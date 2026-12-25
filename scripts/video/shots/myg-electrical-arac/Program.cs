using System.IO;
using System.Reflection;
using System.Windows;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using MYG.Electrical.App;
using MYG.Electrical.App.Services;
using MYG.Electrical.App.ViewModels;
using MYG.Electrical.App.Views;
using MYG.Electrical.Core.Drc;
using MYG.Electrical.Core.Editing;
using MYG.Electrical.Core.Geometry;
using MYG.Electrical.Core.Model;
using MYG.Electrical.Core.Pages;
using MYG.Electrical.Core.Reports;
using MYG.Electrical.Core.Rendering;
using MYG.Electrical.Drawing;
using MYG.Electrical.Infrastructure.Pdf;
using MYG.Electrical.Infrastructure.Serialization;
using MYG.Electrical.Symbols;

namespace MYG.Screenshots;

/// <summary>
/// Tanitim filmi goruntuleri (tools/Screenshots aracinin uyarlanmis kopyasi). Kullanim: arac &lt;cikti klasoru&gt; [list]
/// Gercek ayar/kutuphane/log kullanilmaz; ornek projeler %TEMP% kopyasindan acilir, kaydedilmez.
///   20-kablolu.png      Demo "Guc devresi": otomatik kablolama (yakin gorunum)
///   21-kaymis.png       ayni yer, -M1 25 mm saga kaydirilmis: pinler bakismiyor, kablo yok
///   22-kaymis-drc.png   ayni durumda DRC (F7): bulgular kirmizi
///   23-drc-kamara.png   KamaraFirin: DRC, ilk hata bulgusunun sayfasi ve nesnesi yakin
///   24-malzeme.png      PompaIstasyonu: PDF rapor sayfasi "malzeme listesi" (ayni sahne kompozisyonu, WPF ile)
///   kablolama.html      PompaIstasyonu: WiringChecklistHtml.Build ciktisi (telefon listesi)
/// </summary>
internal static class Program
{
    private const BindingFlags Private = BindingFlags.Instance | BindingFlags.NonPublic;

    [STAThread]
    private static int Main(string[] args)
    {
        var outDir = Path.GetFullPath(args.Length > 0 ? args[0] : "shots");
        var listOnly = args.Contains("list");
        var work = Path.Combine(Path.GetTempPath(), "myg-screenshots", "Electrical-video");
        try
        {
            Shot.Watchdog(150);
            Shot.UseResourcesOf(typeof(App).Assembly);
            var app = new App();
            app.InitializeComponent();
            Shot.SkipAppStartup();

            if (Directory.Exists(work))
            {
                Directory.Delete(work, true);
            }
            Directory.CreateDirectory(work);
            var libraryRoot = Path.Combine(work, "Kutuphane");
            Directory.CreateDirectory(libraryRoot);
            var log = Serilog.Core.Logger.None;
            var settings = new AppSettingsService(log, Path.Combine(work, "settings.json"));
            settings.Settings.LibraryFolder = libraryRoot;
            settings.Settings.Language = "tr";

            var catalog = BuiltInSymbolLibrary.CreateCatalog(Path.Combine(libraryRoot, "Symbols"));
            var devices = BuiltInDeviceLibrary.Create(catalog, Path.Combine(libraryRoot, "Devices"));
            var dialogs = new DialogService();
            var vm = new MainViewModel(dialogs, new ProjectFileService(log), new PdfExporter(catalog, log), log, catalog,
                MakeUpdateService(log), new ShellService(log, dialogs), devices, settings);
            var window = new MainWindow(vm);
            var host = Shot.Adopt(window, 1600, 1000);
            Call(window, "InitializeDocking");
            Call(window, "InitializeToolbars");
            Call(window, "OnResetLayout", window, new RoutedEventArgs());
            Shot.Pump(600);
            var canvas = (DrawingCanvas)window.GetType().GetField("Canvas", Private | BindingFlags.Public)!.GetValue(window)!;

            var samples = FindSamples();
            Directory.CreateDirectory(outDir);

            if (listOnly)
            {
                foreach (var name in new[] { "Demo", "PompaIstasyonu", "KamaraFirin" })
                {
                    Open(vm, Path.Combine(samples, name + ".myge"), work);
                    Console.WriteLine($"== {name}");
                    foreach (var p in vm.Pages)
                    {
                        Console.WriteLine($"  sayfa: {p.Display} [{p.Page.Type}]");
                        foreach (var d in p.Page.Objects.OfType<DeviceObject>().Take(14))
                        {
                            var b = ObjectBounds.Get(d, catalog);
                            Console.WriteLine($"     {d.Reference} ({d.X:0},{d.Y:0}) b=({b.X:0},{b.Y:0},{b.Width:0},{b.Height:0}) {d.Description}");
                        }
                    }
                    vm.BottomPanel.RunDrc();
                    foreach (var f in vm.BottomPanel.Findings.Take(12))
                    {
                        Console.WriteLine($"  DRC {f.SeverityText} {f.Code} {f.Location}: {f.Message}");
                    }
                }
                Environment.Exit(0);
            }

            if (args.Contains("ai"))
            {
                AiShots(vm, host, canvas, catalog, outDir);
                Environment.Exit(0);
            }

            // ---- 1) Demo: otomatik kablolama (en sonda calisir: kaydirma projeyi degistirir, baska proje acilirken kaydet sorusu cikmasin) ----
            void DemoShots()
            {
            Open(vm, Path.Combine(samples, "Demo.myge"), work);
            SelectPage(vm, p => p.Display.Contains("Güç", StringComparison.OrdinalIgnoreCase));
            var page = vm.SelectedPage!.Page;
            var power = page.Objects.OfType<DeviceObject>()
                .Where(d => d.Reference is "-Q1" or "-K1" or "-M1").ToList();
            var k1 = power.Where(d => d.Reference == "-K1").OrderBy(d => d.X).First();
            var region = Union(power.Select(d => ObjectBounds.Get(d, catalog)), 22, 14);
            Zoom(canvas, region);
            Save(host, Path.Combine(outDir, "20-kablolu.png"));
            Console.WriteLine($"   kablo sayisi (bu sayfa): {WireCount(vm, page)}  bolge={Fmt(region)}");
            PrintPoint(canvas, "K1", new Point2D(k1.X, k1.Y));

            // -M1 kaydirilir: -K1 ile pinleri artik karsilikli degil, aradaki 3 kablo kaybolur (-Q1/-K1 kablolari kalir)
            var m1 = power.First(d => d.Reference == "-M1");
            PrintPoint(canvas, "M1", new Point2D(m1.X, m1.Y));
            vm.Session.Select(m1);
            vm.Session.MoveSelection(25, 0);
            vm.Session.ClearSelection();
            Shot.Pump(400);
            Zoom(canvas, region);
            Save(host, Path.Combine(outDir, "21-kaymis.png"));
            Console.WriteLine($"   kablo sayisi (kaymis): {WireCount(vm, page)}");
            PrintPoint(canvas, "M1 kaymis", new Point2D(m1.X, m1.Y));

            vm.BottomPanel.RunDrc();
            Shot.Pump(400);
            Zoom(canvas, region);
            Save(host, Path.Combine(outDir, "22-kaymis-drc.png"));
            Console.WriteLine($"   DRC: {vm.BottomPanel.DrcSummary}");
            foreach (var f in vm.BottomPanel.Findings.Take(8))
            {
                Console.WriteLine($"     {f.SeverityText} {f.Code} {f.Location}: {f.Message}");
            }
            }

            // ---- 2) KamaraFirin: DRC ----
            Open(vm, Path.Combine(samples, "KamaraFirin.myge"), work);
            vm.BottomPanel.RunDrc();
            Shot.Pump(300);
            var err = vm.BottomPanel.Findings.FirstOrDefault(f => f.Severity == DrcSeverity.Error && f.Page is not null && f.ObjectIds.Count > 0);
            Console.WriteLine($"   DRC kamara: {vm.BottomPanel.DrcSummary}");
            foreach (var f in vm.BottomPanel.Findings.Take(10))
            {
                Console.WriteLine($"     {f.SeverityText} {f.Code} {f.Location}: {f.Message}");
            }
            if (err is not null)
            {
                vm.SelectedPage = vm.Pages.First(p => p.Page == err.Page);
                Shot.Pump(500);
                var ids = err.ObjectIds.ToHashSet();
                var objs = err.Page!.Objects.Where(o => ids.Contains(o.Id)).ToList();
                var r = Union(objs.Select(o => ObjectBounds.Get(o, catalog)), 40, 30);
                Zoom(canvas, r);
                // DRC listesinde ilgili satir secili gorunsun
                vm.BottomPanel.GetType().GetProperty("SelectedFinding")?.SetValue(vm.BottomPanel, err);
                Shot.Pump(300);
                Zoom(canvas, r);
                Save(host, Path.Combine(outDir, "23-drc-kamara.png"));
                Console.WriteLine($"   hata: {err.Code} {err.Location}: {err.Message}  bolge={Fmt(r)}");
            }

            // ---- 3) PompaIstasyonu: malzeme listesi rapor sayfasi + telefon listesi ----
            Open(vm, Path.Combine(samples, "PompaIstasyonu.myge"), work);
            var doc = vm.Session.Document;
            var network = vm.Session.Network;
            var reports = ReportPages.Build(doc, network, catalog);
            var bom = reports.FirstOrDefault(x => x.Slice.Table.Title.Contains("Malzeme", StringComparison.OrdinalIgnoreCase));
            if (bom.Page is not null)
            {
                RenderReportPage(doc, bom.Page, bom.Slice, Path.Combine(outDir, "24-malzeme.png"), 12);
            }

            var info = doc.Project;
            var table = MYG.Electrical.Core.Pages.OutputText.Translate(ProjectReports.Create(ReportKind.PanelWiringList, doc, network, catalog), doc);
            var id = info.ProjectNumber.Trim().Length > 0 ? info.ProjectNumber.Trim() : info.Name;
            var html = WiringChecklistHtml.Build(table, info.Name, info.Revision, id, MYG.Electrical.Core.Pages.OutputText.Of(doc));
            File.WriteAllText(Path.Combine(outDir, "kablolama.html"), html, new System.Text.UTF8Encoding(false));
            Console.WriteLine($"OK  kablolama.html  ({table.Rows.Count} satir, proje '{info.Name}', rev '{info.Revision}')");

            DemoShots();
            Environment.Exit(0);
            return 0;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine(ex);
            Environment.Exit(1);
            return 1;
        }
    }

    /// <summary>
    /// "Yapay zeka ile proje" (arguman: ai): 40-ai-komut.png, 41-ai-json.png pencerenin iki sekmesi; 42-ai-sayfa-NN.png
    /// ornek tariften (MachineSpecPrompt.ExampleJson) ProjectGenerator'in urettigi gercek projenin sayfalari.
    /// </summary>
    private static void AiShots(MainViewModel vm, Window host, DrawingCanvas canvas, MYG.Electrical.Core.Symbols.SymbolCatalog catalog, string outDir)
    {
        var ai = new AiProjectViewModel();
        var w = new AiProjectWindow(ai);
        var aiHost = Shot.Adopt(w, 640, 720);
        var tabs = (System.Windows.Controls.TabControl)w.GetType().GetField("Tabs", Private)!.GetValue(w)!;
        var root = (UIElement)aiHost.Content;
        void Buttons()
        {
            foreach (var b in Find<System.Windows.Controls.Button>(root).Where(x => x.IsVisible))
            {
                var p = b.TranslatePoint(new Point(0, 0), root);
                Console.WriteLine($"   dugme '{b.Content}': ({p.X * Shot.Scale:0},{p.Y * Shot.Scale:0},{b.ActualWidth * Shot.Scale:0},{b.ActualHeight * Shot.Scale:0})");
            }
        }
        Shot.Pump(400);
        Buttons();
        Save(aiHost, Path.Combine(outDir, "40-ai-komut.png"));
        tabs.SelectedIndex = 1;
        Shot.Pump(300);
        Save(aiHost, Path.Combine(outDir, "41-ai-bos.png"));
        ai.LoadExample();
        Shot.Pump(400);
        Buttons();
        Save(aiHost, Path.Combine(outDir, "41-ai-json.png"));
        if (!ai.TryRead())
        {
            throw new InvalidOperationException(ai.Error);
        }
        var result = MYG.Electrical.Core.Generation.ProjectGenerator.Generate(ai.Spec!, catalog);
        Console.WriteLine($"   uretildi: {result.Summary}  uyari={result.Warnings.Count}");
        var create = typeof(MainViewModel).GetMethods(Private).First(m => m.Name == "CreateSession");
        typeof(MainViewModel).GetProperty("Session")!.GetSetMethod(true)!.Invoke(vm, new[] { create.Invoke(vm, new object[] { result.Document }) });
        Shot.Pump(600);
        var n = 0;
        foreach (var item in vm.Pages.ToList())
        {
            SelectPage(vm, x => x == item);
            Save(host, Path.Combine(outDir, $"42-ai-sayfa-{++n:00}.png"));
            Console.WriteLine($"   {n:00} {item.Display}");
            PrintPoint(canvas, "sol ust", new Point2D(0, 0));
            PrintPoint(canvas, "sag alt", new Point2D(item.Page.Width, item.Page.Height));
        }
    }

    private static IEnumerable<T> Find<T>(DependencyObject o) where T : DependencyObject
    {
        for (var i = 0; i < VisualTreeHelper.GetChildrenCount(o); i++)
        {
            var c = VisualTreeHelper.GetChild(o, i);
            if (c is T t) yield return t;
            foreach (var x in Find<T>(c)) yield return x;
        }
    }

    private static int WireCount(MainViewModel vm, Page page) =>
        vm.Session.Network.Wires.TryGetValue(page, out var list) ? list.Count : 0;

    private static string Fmt(Rect2D r) => $"({r.X:0},{r.Y:0},{r.Width:0},{r.Height:0})";

    private static Rect2D Union(IEnumerable<Rect2D> rects, double padX, double padY)
    {
        var list = rects.ToList();
        var x0 = list.Min(r => r.X) - padX;
        var y0 = list.Min(r => r.Y) - padY;
        var x1 = list.Max(r => r.X + r.Width) + padX;
        var y1 = list.Max(r => r.Y + r.Height) + padY;
        return new Rect2D(x0, y0, x1 - x0, y1 - y0);
    }

    private static void Zoom(DrawingCanvas canvas, Rect2D world)
    {
        canvas.View.FitTo(world, canvas.ActualWidth, canvas.ActualHeight);
        Shot.Pump(300);
    }

    /// <summary>Dunya noktasinin pencere goruntusundeki yeri (2x olcekli PNG pikseli).</summary>
    private static void PrintPoint(DrawingCanvas canvas, string name, Point2D world)
    {
        var s = canvas.View.WorldToScreen(world);
        var root = (UIElement)Window.GetWindow(canvas)!.Content;
        var p = canvas.TranslatePoint(new Point(s.X, s.Y), root);
        Console.WriteLine($"   {name}: png=({p.X * Shot.Scale:0},{p.Y * Shot.Scale:0})");
    }

    /// <summary>PDF'teki rapor sayfasinin aynisi: cerceve/antet + tablo, ayni ISceneSink kompozisyonu (WPF cizici).</summary>
    private static void RenderReportPage(ProjectDocument doc, Page page, ReportSlice slice, string path, double pxPerMm)
    {
        doc.Pages.Add(page); // PDF aktarimi gibi gecici: sayfa numarasi ve toplam dogru ciksin
        try
        {
            var visual = new DrawingVisual();
            using (var dc = visual.RenderOpen())
            {
                dc.DrawRectangle(Brushes.White, null, new Rect(0, 0, page.Width * pxPerMm, page.Height * pxPerMm));
                dc.PushTransform(new ScaleTransform(pxPerMm, pxPerMm));
                var sink = new WpfSceneSink(dc, doc.Settings.Text.FontFamily);
                PageFrameComposer.Compose(doc, page, sink);
                ReportPages.Compose(slice, ReportPages.Area(page, doc), sink, lang: MYG.Electrical.Core.Pages.OutputText.Of(doc));
                dc.Pop();
            }
            var bmp = new RenderTargetBitmap((int)Math.Round(page.Width * pxPerMm), (int)Math.Round(page.Height * pxPerMm), 96, 96, PixelFormats.Pbgra32);
            bmp.Render(visual);
            var enc = new PngBitmapEncoder();
            enc.Frames.Add(BitmapFrame.Create(bmp));
            using var file = File.Create(path);
            enc.Save(file);
            Console.WriteLine($"OK  {path}  ({bmp.PixelWidth}x{bmp.PixelHeight}) {slice.Table.Title} {slice.Count} satir");
        }
        finally
        {
            doc.Pages.Remove(page);
        }
    }

    private static UpdateService MakeUpdateService(Serilog.ILogger log)
    {
        var svc = (UpdateService)System.Runtime.CompilerServices.RuntimeHelpers.GetUninitializedObject(typeof(UpdateService));
        var locator = new Velopack.Locators.TestVelopackLocator("MYGElectrical", "1.0.0", Path.Combine(Path.GetTempPath(), "myg-screenshots", "velopack"));
        var manager = new Velopack.UpdateManager(new Velopack.Sources.GithubSource(UpdateService.RepositoryUrl, null, false), null, locator);
        typeof(UpdateService).GetField("_manager", Private)!.SetValue(svc, manager);
        return svc;
    }

    private static string FindSamples()
    {
        var fixedPath = @"D:\Github\MYG.Electrical\samples";
        return Directory.Exists(fixedPath) ? fixedPath : Path.GetFullPath("samples");
    }

    private static void Open(MainViewModel vm, string source, string work)
    {
        var copy = Path.Combine(work, Path.GetFileName(source));
        File.Copy(source, copy, true);
        var task = vm.OpenProjectAsync(copy);
        while (!task.IsCompleted)
        {
            Shot.Pump(50);
        }
        task.GetAwaiter().GetResult();
        // Ornek dosyadaki gercek olabilecek kisi/musteri adlari goruntuye girmesin (yalniz bellekteki kopya)
        var info = vm.Session.Document.Project;
        info.PreparedBy = "Demo Kullanıcı";
        if (!string.IsNullOrEmpty(info.Customer))
        {
            info.Customer = "Örnek Müşteri A.Ş.";
        }
        if (!string.IsNullOrEmpty(info.Company) && info.Company != "MYG TECH")
        {
            info.Company = "Örnek Otomasyon Ltd.";
        }
        info.MachineName = info.MachineName.Replace("Tübitak", "", StringComparison.OrdinalIgnoreCase).Trim();
        if (!string.IsNullOrEmpty(info.ProjectManager))
        {
            info.ProjectManager = "Demo Kullanıcı";
        }
        Shot.Pump(300);
    }

    private static void SelectPage(MainViewModel vm, Func<PageItemViewModel, bool> pick)
    {
        vm.SelectedPage = vm.Pages.First(pick);
        Shot.Pump(500);
        vm.ZoomFitCommand.Execute(null);
        Shot.Pump(500);
    }

    private static void Save(Window host, string path) => Shot.Save(host, path);

    private static void Call(object target, string method, params object[] args) =>
        target.GetType().GetMethod(method, Private)!.Invoke(target, args.Length == 0 ? null : args);
}

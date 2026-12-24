using System.IO;
using System.Reflection;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using MYG.VisionQC.App;
using MYG.VisionQC.App.Controls;
using MYG.VisionQC.App.Services;
using MYG.VisionQC.App.ViewModels;
using MYG.VisionQC.Camera;
using MYG.VisionQC.Core.Camera;
using MYG.VisionQC.Core.Engine;
using MYG.VisionQC.Core.Imaging;
using MYG.VisionQC.Core.Io;
using MYG.VisionQC.Core.Measurements;
using MYG.VisionQC.Core.Models;
using MYG.VisionQC.Core.Storage;
using MYG.VisionQC.Io;

namespace MYG.Screenshots;

/// <summary>
/// Tanıtım filmi için MYG VisionQC görüntüleri. Uygulamanın kendi pencereleri, kendi InspectionEngine'i ve ölçüm
/// fonksiyonları kullanılır; görüntüler repodaki samples/Demo/cam0 karelerinden, reçete recipes/Demo.json'dan gelir.
/// Kamera, PLC ve seri port AÇILMAZ: çıkış cihazı bellekteki sahte cihazdır, kamera yerine "test görüntüsü" kullanılır.
/// Vardiya özeti için son 8 saate yayılmış demo çevrimleri aynı motorla (sahte saatle) geçici bir klasöre kaydedilir.
/// Kullanıcının gerçek ayar/sonuç dosyalarına hiçbir şey yazılmaz.
/// </summary>
internal static class Program
{
    private const string Repo = @"D:\Github\MYG.VisionQC";

    [STAThread]
    private static int Main(string[] args)
    {
        var outDir = Path.GetFullPath(args.Length > 0 ? args[0] : "shots");
        bool probe = args.Contains("--probe");
        try
        {
            Shot.Watchdog(120);
            Shot.UseResourcesOf(typeof(App).Assembly);
            var app = new App();
            app.InitializeComponent();
            Shot.SkipAppStartup();
            Loc.Language = "tr";

            // geçici çalışma klasörü: reçete kopyası, sonuç veritabanı, NOK görüntüleri
            string work = Path.Combine(Path.GetTempPath(), "myg-visionqc-video");
            if (Directory.Exists(work)) Directory.Delete(work, true);
            Directory.CreateDirectory(Path.Combine(work, "recipes"));
            File.Copy(Path.Combine(Repo, "recipes", "Demo.json"), Path.Combine(work, "recipes", "Demo.json"));

            string samples = Path.Combine(Repo, "samples", "Demo", "cam0");
            GrayImage good = LoadImage(Path.Combine(samples, "frame_001.png"));
            GrayImage edge = LoadImage(Path.Combine(samples, "frame_002.png"));
            GrayImage hole = LoadImage(Path.Combine(samples, "frame_003.png"));

            var store = new RecipeStore(Path.Combine(work, "recipes"));
            Recipe recipe = store.Load("Demo");
            var registry = MeasurementRegistry.CreateDefault();
            var logger = new ResultLogger(work, SavePng);
            var clock = new DemoClock();
            var output = new FakeOutput();

            // ---- 1) vardiya: son 8 saate yayılmış demo çevrimleri (aynı motor, sahte saat, beklemeler 0) ----
            var bulkSettings = new AppSettings { Delays = ZeroDelays() };
            var scripted = new ScriptedCamera();
            var bulk = new InspectionEngine(_ => scripted, output, registry, bulkSettings, new NoInput(), logger, clock)
            {
                Recipe = recipe,
            };

            if (probe)
            {
                foreach (var (name, img) in new[] { ("frame_001", good), ("frame_002", edge), ("frame_003", hole) })
                {
                    scripted.Frame = img;
                    bulk.StartAsync().GetAwaiter().GetResult();
                    Console.WriteLine($"{name}: {bulk.State}  {bulk.BannerText}");
                    foreach (var o in bulk.LastCycle!.Outcomes)
                        Console.WriteLine($"   {o.Roi.Name,-12} value={o.Result.Value} pass={o.Result.Pass} text={o.Result.Text}");
                    bulk.Reset();
                }
                Environment.Exit(0);
                return 0;
            }

            DateTime end = DateTime.Now.AddMinutes(-3);
            DateTime start = end.AddHours(-7.8);
            const int cycles = 236;
            // demo dağılımı (sabit tohum, her çalıştırmada aynı). Demo reçetesinde frame_002 (hafif eğik kenar)
            // tolerans içinde: OK sayılır. Hatayı yalnız frame_003 (delik yok) verir.
            var rnd = new Random(87);
            var plan = Enumerable.Repeat(good, cycles).ToArray();
            foreach (int i in Enumerable.Range(0, cycles).OrderBy(_ => rnd.Next()).Take(40)) plan[i] = edge;
            foreach (int i in Enumerable.Range(0, cycles).Where(i => plan[i] == good).OrderBy(_ => rnd.Next()).Take(9)) plan[i] = hole;
            for (int i = 0; i < cycles; i++)
            {
                clock.Fixed = start.AddSeconds((end - start).TotalSeconds * i / cycles + rnd.Next(0, 40));
                scripted.Frame = plan[i];
                bulk.StartAsync().GetAwaiter().GetResult();
                bulk.Reset();
            }
            clock.Fixed = null;
            bulk.Dispose();
            Console.WriteLine($"vardiya: {cycles} çevrim yazıldı ({start:HH:mm} - {end:HH:mm})");

            // ---- 2) operatör ekranı: uygulamanın MainWindow'u, MainViewModel'i ve motoru ----
            var settings = new AppSettings { Delays = ZeroDelays() };
            // OK/NOK ekranda kalsın: sonuç sonrası beklemeler uzun, görüntü alınınca Reset ile kesilir
            settings.Delays.NokHoldMs = 60000;
            settings.Delays.OkBeforeStampMs = 60000;
            var cameras = new CameraManager(recipe, CameraMode.Demo, Path.Combine(Repo, "samples", "Demo")); // kaynaklar başlatılmaz
            var io = new IoManager(new IOutputDevice[] { output });
            var input = new KeyboardScannerInput();
            MainViewModel? vm = null;
            var engine = new InspectionEngine(
                index => new StillImageCameraSource(cameras.Get(index)!, () => vm!.TestImage),
                output, registry, settings, input, logger, TimeProvider.System)
            {
                Recipe = recipe,
            };

            string logo = Path.Combine(work, "Assets", "myg-logo.png");
            typeof(App).GetMethod("EnsureLogo", BindingFlags.Static | BindingFlags.NonPublic)!.Invoke(null, [logo]);
            vm = new MainViewModel(engine, io, input, recipe, logo);

            SettingsViewModel CreateSettings() =>
                new(settings, Path.Combine(work, "settings.json"), store, engine, io, logger, cameras);
            var window = new MainWindow(vm, input, cameras, engine, settings, recipe, CreateSettings);
            var cameraHost = (CameraView)typeof(MainWindow)
                .GetField("CameraHost", BindingFlags.Instance | BindingFlags.NonPublic)!.GetValue(window)!;
            var host = Shot.Adopt(window, 1280, 1024);

            vm.TestImage = good;
            Shot.Pump(300);
            Shot.Save(host, Path.Combine(outDir, "01-hazir.png"));

            Cycle(engine, EngineState.Ok);
            Shot.Save(host, Path.Combine(outDir, "02-ok.png"));
            Reset(engine);

            vm.TestImage = hole;
            Cycle(engine, EngineState.Nok);
            Shot.Save(host, Path.Combine(outDir, "03-nok.png"));
            // son NOK sonucu açık kalsın: ayarlar penceresindeki reçete kartları canlı değerleri gösterir

            // ---- 3) ayarlar: reçete / ölçüm bölgeleri ve tarama sonuçları (vardiya özeti) ----
            // Ayarlar açılırken kamera listesi için gerçek kameralar yoklanır (CameraProbe). Bunu engellemek için
            // listeye çalışıyor görünen, hiç açılmamış bir OpenCV kaynağı eklenir: uygulama o durumda yoklama yapmaz.
            var idle = new OpenCvCameraSource(new CameraConfig { Index = 9 });
            typeof(OpenCvCameraSource).GetProperty(nameof(OpenCvCameraSource.IsRunning))!.SetValue(idle, true);
            var sources = (Dictionary<int, ICameraSource>)typeof(CameraManager)
                .GetField("_sources", BindingFlags.Instance | BindingFlags.NonPublic)!.GetValue(cameras)!;
            sources[9] = idle;

            var svm = CreateSettings();
            var picker = new RoiPickService(cameraHost, () => vm.TestImage, i => i == 9 ? null : cameras.Get(i), _ => { });
            var sw = new SettingsWindow(svm, picker)
            {
                WindowStartupLocation = WindowStartupLocation.Manual,
                Left = -32000,
                Top = -32000,
                Width = 1185,
                Height = 640,
                ShowActivated = false,
            };
            TextOptions.SetTextFormattingMode(sw, TextFormattingMode.Ideal);
            sw.Show();
            Shot.SaveWindow(sw, Path.Combine(outDir, "05-recete.png"));
            // operatör ekranı ROI düzenleme görünümünde (reçetenin ölçüm bölgeleri görüntü üstünde)
            Shot.Save(host, Path.Combine(outDir, "05b-roi-duzenleme.png"));

            var tabs = FindTabs(sw);
            tabs.SelectedIndex = 3; // Tarama sonuçları
            svm.SummaryRangeIndex = 1; // Son 8 saat
            Shot.SaveWindow(sw, Path.Combine(outDir, "06-vardiya-ozeti.png"));
            Console.WriteLine($"özet: {svm.SummaryCounts} | {svm.SummaryTop}");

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

    private static DelaySettings ZeroDelays() => new()
    {
        PreScanMs = 0, CaptureSettleMs = 0, ScanStepMs = 0, ResultMs = 0,
        OkBeforeStampMs = 0, StampHoldMs = 0, AfterStampMs = 0, NokHoldMs = 0,
    };

    /// <summary>Çevrimi başlatır, motor beklenen sonuca gelene kadar arayüz kuyruğunu işler.</summary>
    private static void Cycle(InspectionEngine engine, EngineState expected)
    {
        _ = Task.Run(engine.StartAsync);
        var deadline = DateTime.UtcNow.AddSeconds(10);
        while (engine.State != expected)
        {
            if (DateTime.UtcNow > deadline)
                throw new InvalidOperationException($"Beklenen {expected}, motor: {engine.State} {engine.BannerText}");
            Shot.Pump(30);
        }
        Shot.Pump(400); // kaplama 20 fps ile çizilir
    }

    private static void Reset(InspectionEngine engine)
    {
        engine.Reset();
        var deadline = DateTime.UtcNow.AddSeconds(5);
        while (engine.State != EngineState.Ready && DateTime.UtcNow < deadline) Shot.Pump(30);
    }

    private static TabControl FindTabs(DependencyObject root)
    {
        foreach (object child in LogicalTreeHelper.GetChildren(root))
        {
            if (child is TabControl tc) return tc;
            if (child is DependencyObject d && FindTabsOrNull(d) is { } found) return found;
        }
        throw new InvalidOperationException("TabControl bulunamadı");
    }

    private static TabControl? FindTabsOrNull(DependencyObject root)
    {
        foreach (object child in LogicalTreeHelper.GetChildren(root))
        {
            if (child is TabControl tc) return tc;
            if (child is DependencyObject d && FindTabsOrNull(d) is { } found) return found;
        }
        return null;
    }

    private static GrayImage LoadImage(string path)
    {
        using FileStream stream = File.OpenRead(path);
        BitmapFrame decoded = BitmapFrame.Create(stream, BitmapCreateOptions.None, BitmapCacheOption.OnLoad);
        var converted = new FormatConvertedBitmap(decoded, PixelFormats.Rgb24, null, 0);
        var rgb = new byte[converted.PixelWidth * converted.PixelHeight * 3];
        converted.CopyPixels(rgb, converted.PixelWidth * 3, 0);
        return GrayImage.FromRgb24(converted.PixelWidth, converted.PixelHeight, rgb);
    }

    private static void SavePng(GrayImage image, string path)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        BitmapSource bitmap = image.Rgb is { } rgb
            ? BitmapSource.Create(image.Width, image.Height, 96, 96, PixelFormats.Rgb24, null, rgb, image.Width * 3)
            : BitmapSource.Create(image.Width, image.Height, 96, 96, PixelFormats.Gray8, null, image.Pixels, image.Width);
        var encoder = new PngBitmapEncoder();
        encoder.Frames.Add(BitmapFrame.Create(bitmap));
        using FileStream stream = File.Create(path);
        encoder.Save(stream);
    }
}

/// <summary>Sistem saati; <see cref="Fixed"/> doluyken o anı döndürür (geçmiş vardiya kayıtları için).</summary>
internal sealed class DemoClock : TimeProvider
{
    public DateTime? Fixed { get; set; }

    public override DateTimeOffset GetUtcNow() =>
        Fixed is { } t ? new DateTimeOffset(t).ToUniversalTime() : base.GetUtcNow();
}

/// <summary>Bellekteki çıkış cihazı: hep bağlı, hiçbir donanıma yazmaz.</summary>
internal sealed class FakeOutput : IOutputDevice
{
    public string Name => "Demo";
    public bool IsConnected => true;
    public Task<bool> ConnectAsync() => Task.FromResult(true);
    public Task WriteAsync(Outputs o) => Task.CompletedTask;
#pragma warning disable CS0067
    public event EventHandler? StartPressed;
    public event EventHandler? ResetPressed;
#pragma warning restore CS0067
}

internal sealed class NoInput : IExternalInput
{
#pragma warning disable CS0067
    public event EventHandler? StartRequested;
    public event EventHandler? ResetRequested;
#pragma warning restore CS0067
    public Task<string?> ReadScannerLineAsync(TimeSpan timeout, CancellationToken ct) => Task.FromResult<string?>(null);
}

/// <summary>Kamera yerine sıradaki örnek kareyi veren kaynak (vardiya kayıtları için).</summary>
internal sealed class ScriptedCamera : ICameraSource
{
    public GrayImage? Frame { get; set; }
    public int Index => 0;
    public bool IsRunning => true;
    public Task StartAsync() => Task.CompletedTask;
    public Task StopAsync() => Task.CompletedTask;
    public Task<GrayImage> GrabFreshAsync(CancellationToken ct) => Task.FromResult(Frame!);
#pragma warning disable CS0067
    public event EventHandler<GrayImage>? FrameArrived;
#pragma warning restore CS0067
}

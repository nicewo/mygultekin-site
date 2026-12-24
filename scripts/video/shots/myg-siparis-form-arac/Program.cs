using System.IO;
using System.Reflection;
using System.Windows;
using System.Windows.Controls;
using MyG.SiparisForm;
using MyG.SiparisForm.Models;
using MyG.SiparisForm.Services;

namespace MYG.Screenshots;

/// <summary>
/// MyG Sipariş Form tanıtım filmi kareleri. Kullanım: dotnet run -- &lt;çıktı klasörü&gt;
/// D:\Github\MyG.SiparisForm\tools\Screenshots aracının uyarlanmış kopyası: aynı uydurma demo klasörü (%TEMP%),
/// ek olarak kategori/marka/model seçimi, listeye ekleme, sipariş takibi ve uygulamanın kendi PDF çıktısı.
/// Bilgisayardaki ayar (ortak klasör yolu) okunmaz ve değiştirilmez.
/// </summary>
internal static class Program
{
    private const BindingFlags Private = BindingFlags.Instance | BindingFlags.NonPublic;

    [STAThread]
    private static int Main(string[] args)
    {
        var outDir = Path.GetFullPath(args.Length > 0 ? args[0] : "shots");
        try
        {
            Shot.Watchdog(120);
            Velopack.VelopackApp.Build().Run();
            Shot.UseResourcesOf(typeof(App).Assembly);
            var app = new App();
            app.InitializeComponent();
            Shot.SkipAppStartup();

            var demoFolder = Demo.CreateDataFolder();
            var settings = new AppSettingsService { DataFolder = demoFolder };
            var window = new MainWindow(settings);
            if (window.FindName("DataFolderText") is TextBlock folderText)
                folderText.Text = @"C:\Users\Ortak\OneDrive\Malzeme Talep";
            var host = Shot.Adopt(window, 1440, 1000);

            Invoke(window, "ShowPage", "dashboard");
            Shot.Save(host, Path.Combine(outDir, "01-genel-bakis.png"));

            var listPath = Path.Combine(demoFolder, DataService.RequestsFolderName, Demo.MainListName + ".xlsx");
            var savedType = typeof(MainWindow).GetNestedType("SavedRequest", BindingFlags.NonPublic)!;
            var list = Activator.CreateInstance(savedType, listPath)!;
            Invoke(window, "OpenSavedRequest", list);
            Shot.Save(host, Path.Combine(outDir, "10-liste.png"));

            // Kategori → marka → model: gerçek SelectionChanged olayları zinciri süzer
            var category = (ComboBox)window.FindName("CategoryCombo");
            var brand = (ComboBox)window.FindName("BrandCombo");
            var product = (ComboBox)window.FindName("ProductCombo");
            var quantity = (TextBox)window.FindName("QuantityTextBox");
            category.SelectedItem = "Şalt";
            Shot.Save(host, Path.Combine(outDir, "11-kategori.png"));
            brand.SelectedItem = "Schneider";
            Shot.Save(host, Path.Combine(outDir, "12-marka.png"));
            product.SelectedItem = product.Items.Cast<Material>().First(m => m.Model == "LC1D09BD");
            quantity.Text = "3";
            Shot.Save(host, Path.Combine(outDir, "13-model.png"));

            // "+ Listeye Ekle": uygulamanın kendi düğme kodu (kaydı da yapar)
            Invoke(window, "AddItem_Click", window, new RoutedEventArgs());
            Shot.Save(host, Path.Combine(outDir, "14-eklendi.png"));

            // Sipariş takibi: durumlar uygulamanın kendi servisiyle <liste>.takip.json dosyasına yazılır, liste yeniden açılır
            var items = new DataService(demoFolder).LoadRequest(listPath);
            OrderTrackingService.Update(listPath, items
                .Select(i => (Item: i, Status: Demo.StatusOf(i.Model)))
                .Where(x => x.Status != OrderStatus.Requested)
                .Select(x => new KeyValuePair<string, TrackingEntry>(OrderTrackingService.KeyOf(x.Item), new TrackingEntry
                {
                    Status = x.Status,
                    Date = DateTime.Today,
                    ReceivedQuantity = x.Status == OrderStatus.Arrived ? x.Item.Quantity : null,
                })));
            Invoke(window, "OpenSavedRequest", list);
            Shot.Save(host, Path.Combine(outDir, "20-takip.png"));
            // Durum rozetine tıklama: uygulamanın kendi StatusBadge_Click kodu (İstendi → Sipariş edildi)
            var grid = (DataGrid)window.FindName("RequestGrid");
            var added = grid.Items.Cast<RequestItem>().First(i => i.Model == "LC1D09BD");
            Invoke(window, "StatusBadge_Click", new Button { Tag = added }, new RoutedEventArgs());
            Shot.Save(host, Path.Combine(outDir, "22-rozet.png"));
            ((CheckBox)window.FindName("OnlyMissingCheck")).IsChecked = true;
            Shot.Save(host, Path.Combine(outDir, "21-eksikler.png"));

            Invoke(window, "ShowPage", "catalog");
            Shot.Save(host, Path.Combine(outDir, "40-katalog.png"));

            // PDF: Excel yolu değil, uygulamanın yerleşik PDF yazıcısı (PdfFormWriter); ilk sayfa PNG'ye çizilir
            var service = new DataService(demoFolder);
            var request = new RequestDocument { Name = Demo.MainListName, CreatedAt = service.ReadRequestDate(listPath) ?? DateTime.Today };
            foreach (var item in service.LoadRequest(listPath))
                request.Items.Add(item);
            var pdfPath = Path.Combine(demoFolder, Demo.MainListName + ".pdf");
            PdfFormWriter.Write(pdfPath, request, service.LoadCompany(), service.LogoPath);
            Task.Run(() => PdfShot.RenderFirstPage(pdfPath, Path.Combine(outDir, "30-pdf.png"), 2000)).GetAwaiter().GetResult();

            File.Copy(Path.Combine(@"D:\Github\MyG.SiparisForm", "assets", "app-256.png"), Path.Combine(outDir, "icon.png"), true);
            Console.WriteLine("OK  icon.png");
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

    private static void Invoke(MainWindow window, string method, params object[] args) =>
        typeof(MainWindow).GetMethod(method, Private)!.Invoke(window, args);
}

internal static class PdfShot
{
    public static async Task RenderFirstPage(string pdfPath, string pngPath, uint width)
    {
        var file = await Windows.Storage.StorageFile.GetFileFromPathAsync(pdfPath);
        var doc = await Windows.Data.Pdf.PdfDocument.LoadFromFileAsync(file);
        using var page = doc.GetPage(0);
        using var stream = new Windows.Storage.Streams.InMemoryRandomAccessStream();
        await page.RenderToStreamAsync(stream, new Windows.Data.Pdf.PdfPageRenderOptions { DestinationWidth = width });
        stream.Seek(0);
        Directory.CreateDirectory(Path.GetDirectoryName(pngPath)!);
        using (var output = File.Create(pngPath))
        using (var input = stream.AsStreamForRead())
            await input.CopyToAsync(output);
        Console.WriteLine($"OK  {pngPath}  (pdf {doc.PageCount} sayfa)");
    }
}

internal static class Demo
{
    public const string MainListName = "Hat 2 Pano Revizyonu";

    /// <summary>Takip ekranı için demo durumları (LC1D09BD az önce eklendi: İstendi).</summary>
    public static OrderStatus StatusOf(string model) => model switch
    {
        "DVP28SV11T2" or "DVP16SP11T" or "DOP-107WV" or "GV2ME10" or "NDR-120-24" or "UT 2,5" or "ÖLFLEX CLASSIC 110 4G1,5"
            or "AE 1060.500" => OrderStatus.Arrived,
        "VFD9A0MS43ANSAA" or "VFD4A2MS43ANSAA" or "PLC-RSC-24DC/21" or "XB5AS8442" => OrderStatus.Ordered,
        _ => OrderStatus.Requested,
    };

    private static Material M(string category, string brand, string model, string spec, string unit = "Adet") =>
        new() { Category = category, Brand = brand, Model = model, Specifications = spec, Unit = unit };

    private static readonly Material[] Catalog =
    [
        M("PLC", "Delta", "DVP28SV11T2", "16 DI / 12 DO transistör, 24 VDC"),
        M("PLC", "Delta", "DVP16SP11T", "8 DI / 8 DO genişleme modülü"),
        M("PLC", "Siemens", "6ES7214-1AG40-0XB0", "S7-1200 CPU 1214C DC/DC/DC"),
        M("HMI", "Delta", "DOP-107WV", "7\" dokunmatik operatör paneli, Ethernet"),
        M("HMI", "Weintek", "MT8071iE", "7\" HMI, Ethernet + RS485"),
        M("Sürücü", "Delta", "VFD9A0MS43ANSAA", "MS300 4 kW 400 V frekans invertörü"),
        M("Sürücü", "Delta", "VFD4A2MS43ANSAA", "MS300 1.5 kW 400 V frekans invertörü"),
        M("Servo", "Delta", "ASD-B3-0421-L", "B3 servo sürücü 400 W"),
        M("Servo", "Delta", "ECM-B3M-C20604RS1", "B3 servo motor 400 W, 3000 rpm"),
        M("Şalt", "Schneider", "LC1D09BD", "Kontaktör 9 A, 24 VDC bobin"),
        M("Şalt", "Schneider", "GV2ME10", "Motor koruma şalteri 4–6.3 A"),
        M("Şalt", "Schneider", "A9F74316", "Otomatik sigorta C16 3P"),
        M("Şalt", "Schneider", "A9F74106", "Otomatik sigorta C6 1P"),
        M("Güç kaynağı", "Mean Well", "NDR-120-24", "Ray tipi 24 VDC 5 A"),
        M("Güç kaynağı", "Mean Well", "HDR-60-24", "Ray tipi 24 VDC 2.5 A"),
        M("Röle", "Phoenix Contact", "PLC-RSC-24DC/21", "Röle modülü 24 VDC, 1 C/O"),
        M("Klemens", "Phoenix Contact", "UT 2,5", "Vidalı ray klemensi 2.5 mm²"),
        M("Klemens", "Phoenix Contact", "UT 4-PE", "Topraklama klemensi 4 mm²"),
        M("Sensör", "Omron", "E2E-X5ME1", "Endüktif M18, 5 mm, PNP NO"),
        M("Sensör", "Sick", "WTB4-3P2161", "Cisimden yansımalı fotosel, PNP"),
        M("Enkoder", "Autonics", "E40S6-1024-3-T-24", "1024 P/R artımsal enkoder, 24 VDC"),
        M("Kablo", "Lapp", "ÖLFLEX CLASSIC 110 4G1,5", "4 x 1.5 mm² kumanda kablosu", "Metre"),
        M("Kablo", "Lapp", "UNITRONIC LiYCY 2x0,5", "Ekranlı sinyal kablosu (RS485)", "Metre"),
        M("Pano", "Rittal", "AE 1060.500", "Kompakt pano 600 x 600 x 210 mm"),
        M("Pano", "Legrand", "Kablo kanalı 40x60", "Delikli kablo kanalı, gri", "Metre"),
        M("Pano", "Schneider", "XB5AS8442", "Acil stop butonu, kafa tipi, kilitli"),
        M("Pano", "Schneider", "XB5AVB3", "Sinyal lambası 24 V, yeşil LED"),
    ];

    public static string CreateDataFolder()
    {
        var root = Path.Combine(Path.GetTempPath(), "myg-screenshots", "SiparisForm-video-veri");
        if (Directory.Exists(root)) Directory.Delete(root, recursive: true);
        Directory.CreateDirectory(root);

        var service = new DataService(root);
        service.SaveCatalog([.. Catalog]);
        service.SaveCompany(new CompanyProfile
        {
            CompanyName = "Örnek Makina Otomasyon Ltd. Şti.",
            Address = "Organize Sanayi Bölgesi 3. Cadde No: 12",
            TaxOffice = "Örnek VD",
            TaxNumber = "0000000000",
            Contact = "satinalma@ornek-makina.com.tr",
        });

        SaveList(service, "Kamara Fırını Bakım", DateTime.Today.AddDays(-12).AddHours(15),
            ("Şalt", "Schneider", "LC1D09BD", 4), ("Sensör", "Omron", "E2E-X5ME1", 2), ("Güç kaynağı", "Mean Well", "HDR-60-24", 1));
        SaveList(service, "Laminasyon Hattı Ek Malzeme", DateTime.Today.AddDays(-5).AddHours(11),
            ("Servo", "Delta", "ASD-B3-0421-L", 2), ("Servo", "Delta", "ECM-B3M-C20604RS1", 2), ("Enkoder", "Autonics", "E40S6-1024-3-T-24", 1),
            ("Kablo", "Lapp", "UNITRONIC LiYCY 2x0,5", 25));
        // Film: kontaktör (LC1D09BD) bu listeye sonradan eklenir
        SaveList(service, MainListName, DateTime.Today.AddDays(-1).AddHours(16).AddMinutes(40),
            ("PLC", "Delta", "DVP28SV11T2", 1), ("PLC", "Delta", "DVP16SP11T", 1), ("HMI", "Delta", "DOP-107WV", 1),
            ("Sürücü", "Delta", "VFD9A0MS43ANSAA", 2), ("Sürücü", "Delta", "VFD4A2MS43ANSAA", 3),
            ("Şalt", "Schneider", "GV2ME10", 5), ("Şalt", "Schneider", "A9F74316", 1),
            ("Güç kaynağı", "Mean Well", "NDR-120-24", 1), ("Röle", "Phoenix Contact", "PLC-RSC-24DC/21", 12),
            ("Klemens", "Phoenix Contact", "UT 2,5", 80), ("Kablo", "Lapp", "ÖLFLEX CLASSIC 110 4G1,5", 60),
            ("Pano", "Rittal", "AE 1060.500", 1), ("Pano", "Schneider", "XB5AS8442", 1));
        return root;
    }

    private static void SaveList(DataService service, string name, DateTime createdAt,
        params (string Category, string Brand, string Model, decimal Quantity)[] rows)
    {
        var doc = new RequestDocument { Name = name, CreatedAt = createdAt };
        foreach (var r in rows)
        {
            var m = Catalog.First(x => x.Brand == r.Brand && x.Model == r.Model);
            doc.Items.Add(new RequestItem
            {
                Category = r.Category, Brand = r.Brand, Model = r.Model, Specifications = m.Specifications,
                Quantity = r.Quantity, Unit = m.Unit,
            });
        }
        var path = service.SaveRequest(doc);
        File.SetLastWriteTime(path, createdAt);
    }
}

using System.IO;
using System.Reflection;
using System.Windows;
using MYG.HmiVncPanel;
using MYG.HmiVncPanel.Services;
using MYG.HmiVncPanel.ViewModels;

namespace MYG.Screenshots;

/// <summary>
/// Tanıtım filmi için HMI VNC Paneli görüntüleri (uygulama reposundaki tools/Screenshots aracının uyarlaması).
/// Gerçek ağ/IP/müşteri bilgisi görünmez: her şey aşağıdaki demo verisidir. Ayar dosyasına hiçbir şey yazılmaz
/// (kaydetme yalnız komutlarda var; komut çalıştırılmaz).
/// </summary>
internal static class Program
{
    [STAThread]
    private static int Main(string[] args)
    {
        var outDir = Path.GetFullPath(args.Length > 0 ? args[0] : "shots");
        try
        {
            Shot.Watchdog(90);
            Velopack.VelopackApp.Build().Run();
            Shot.UseResourcesOf(typeof(App).Assembly);
            var app = new App();
            app.InitializeComponent();
            Shot.SkipAppStartup();

            var log = new AppLog();
            var settings = new SettingsService();
            var vm = new MainViewModel(log, settings, new PortForwardService(log), new VncShareService(log),
                new UpdateService(log), new VncInstaller(log));
            ((System.Windows.Threading.DispatcherTimer)typeof(MainViewModel)
                .GetField("_sessionTimer", BindingFlags.Instance | BindingFlags.NonPublic)!
                .GetValue(vm)!).Stop();
            var window = new MainWindow(vm);
            // kayıtlı makineler bölümü eklendiği için pencere eski görüntülerden uzun
            var host = Shot.Adopt(window, 1100, 1160);

            Demo.Common(vm, settings);
            Demo.Off(vm);
            Shot.Save(host, Path.Combine(outDir, "10-kayitli-makineler.png"));

            vm.MachineSearch = "örnek";
            Shot.Save(host, Path.Combine(outDir, "11-makine-ara.png"));

            Demo.Search(vm, "örnek");
            Shot.Save(host, Path.Combine(outDir, "11b-makine-secili.png"));

            Demo.Connected(vm);
            Shot.Save(host, Path.Combine(outDir, "12-makineye-baglandi.png"));

            Demo.Sharing(vm);
            Shot.Save(host, Path.Combine(outDir, "14-pencere-paylas.png"));

            // QR penceresi: yerel bağlantı sayfasının linki (demo adres)
            var ctor = typeof(QrDialog).GetConstructor(BindingFlags.Instance | BindingFlags.NonPublic,
                [typeof(LocalAddress), typeof(string), typeof(int)])
                ?? throw new InvalidOperationException("QrDialog kurucusu bulunamadı");
            var qr = (Window)ctor.Invoke([vm.Addresses[0], "http://192.168.43.105:5980/", 5900]);
            qr.WindowStartupLocation = WindowStartupLocation.Manual;
            qr.Left = -32000;
            qr.Top = -32000;
            qr.ShowActivated = false;
            qr.ShowInTaskbar = false;
            qr.Show();
            Shot.SaveWindow(qr, Path.Combine(outDir, "13-qr.png"));
            qr.Close();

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
}

internal static class Demo
{
    private static readonly DateTime T0 = DateTime.Today.AddHours(9).AddMinutes(14);

    public static void Common(MainViewModel vm, SettingsService settings)
    {
        vm.VersionText = "v1.0.12";
        vm.IsVncInstalled = true;
        vm.IsUpdateReady = false;

        vm.RecentIps.Clear();
        foreach (var ip in new[] { "192.168.10.50", "192.168.1.20", "10.0.0.15" }) vm.RecentIps.Add(ip);
        vm.HmiIp = "";

        // kullanıcının gerçek kayıtlı makineleri görünmesin: yalnız bellekte demo listesi
        var m = settings.Settings.Machines;
        m.Clear();
        m.Add(new SavedMachine { Customer = "Demo Seramik", Name = "Hat 1 Sırlama", Ip = "192.168.10.50" });
        m.Add(new SavedMachine { Customer = "Demo Seramik", Name = "Fırın Girişi", Ip = "192.168.10.51" });
        m.Add(new SavedMachine { Customer = "Örnek Laminasyon", Name = "Alev Hattı", Ip = "192.168.1.20" });
        m.Add(new SavedMachine { Customer = "Örnek Laminasyon", Name = "Sarıcı", Ip = "192.168.1.21" });
        m.Add(new SavedMachine { Customer = "Test Atölyesi", Name = "Pres 2", Ip = "10.0.0.15" });
        vm.SelectedMachine = null;
        vm.MachineSearch = "x";
        vm.MachineSearch = "";

        vm.Devices.Clear();
        vm.Devices.Add(new VncDevice("192.168.10.50", "HMI-HAT1", "RFB 003.008"));
        vm.Devices.Add(new VncDevice("192.168.10.51", "HMI-SIRLAMA", "RFB 003.008"));
        vm.Devices.Add(new VncDevice("192.168.10.70", null, null));
        vm.IsScanning = false;
        vm.ScanProgress = 100;
        vm.ScanStatus = "192.168.43.0/24, 192.168.10.0/24 — 3 cihaz (09:14)";

        vm.Addresses.Clear();
        vm.Addresses.Add(new LocalAddress("192.168.43.105", 24, "Kablosuz", "Wi-Fi", "Intel Wi-Fi 6 AX201", "Saha-Hotspot"));
        vm.Addresses.Add(new LocalAddress("192.168.10.200", 24, "Kablolu", "Ethernet", "Realtek USB GbE", null));

        vm.Windows.Clear();
        vm.Windows.Add(new OpenWindow(4120, "WPLSoft", "WPLSoft - Hat1_Sirlama.dvp"));
        vm.Windows.Add(new OpenWindow(5532, "DOPSoft", "DOPSoft - Operator_Panel.dop"));

        vm.HasEthernet = true;
        vm.IsEthernetApplied = true;
        vm.EthernetTitle = "Ethernet  ·  1 Gbps";
        vm.EthernetDetail = "169.254.31.7/16  (DHCP)";
        vm.EthernetLevel = "ok";
        vm.EthernetMessage = "HMI ağları ekli: 192.168.10.x, 192.168.1.x";
    }

    public static void Off(MainViewModel vm)
    {
        vm.State = PanelState.Off;
        vm.StateText = "Kapalı";
        vm.StateDetail = "Paylaşım ve yönlendirme yok";
        vm.SessionText = "";
        vm.SelectedWindow = null;
        Logs(vm,
            (LogLevel.Info, "HMI VNC Paneli açıldı. Açılış temizliği..."),
            (LogLevel.Info, "Tarama bitti: 3 cihaz — HMI-HAT1 (192.168.10.50), HMI-SIRLAMA (192.168.10.51), 192.168.10.70"));
    }

    public static void Search(MainViewModel vm, string text)
    {
        vm.MachineSearch = text;
        vm.SelectedMachine = vm.Machines.FirstOrDefault(x => x.Name == "Alev Hattı");
    }

    public static void Connected(MainViewModel vm)
    {
        vm.State = PanelState.Forwarding;
        vm.StateText = "Yönlendirme açık";
        vm.StateDetail = "bu PC:5900 → 192.168.1.20:5900";
        vm.SessionText = "Telefon bağlı: 192.168.43.12  ·  HMI bağlantısı var";
        Logs(vm,
            (LogLevel.Info, "HMI VNC Paneli açıldı. Açılış temizliği..."),
            (LogLevel.Info, "Tarama bitti: 3 cihaz — HMI-HAT1 (192.168.10.50), HMI-SIRLAMA (192.168.10.51), 192.168.10.70"),
            (LogLevel.Success, "YÖNLENDİRME AÇIK: bu PC:5900 → 192.168.1.20:5900. Telefondan aşağıdaki adreslerden birine bağlan."),
            (LogLevel.Success, "Telefon bağlı: 192.168.43.12  ·  HMI bağlantısı var"));
    }

    public static void Sharing(MainViewModel vm)
    {
        vm.MachineSearch = "";
        vm.SelectedMachine = null;
        vm.HmiIp = "";
        vm.State = PanelState.Sharing;
        vm.StateText = "Pencere paylaşılıyor";
        vm.StateDetail = "TightVNC → DOPSoft - Operator_Panel.dop";
        vm.SessionText = "Telefon bağlı: 192.168.43.12";
        vm.SelectedWindow = vm.Windows[1];
        Logs(vm,
            (LogLevel.Info, "HMI VNC Paneli açıldı. Açılış temizliği..."),
            (LogLevel.Success, "Pencere paylaşımı hazır: listeden pencereyi seçip paylaş."),
            (LogLevel.Info, "TightVNC başlatılıyor (yalnızca seçili pencere paylaşılacak)..."),
            (LogLevel.Success, "PAYLAŞIM AÇIK: DOPSoft - Operator_Panel.dop"),
            (LogLevel.Success, "Telefon bağlı: 192.168.43.12"));
    }

    private static void Logs(MainViewModel vm, params (LogLevel Level, string Message)[] lines)
    {
        vm.Logs.Clear();
        for (var i = 0; i < lines.Length; i++)
        {
            vm.Logs.Add(new LogEntry(T0.AddSeconds(i * 7), lines[i].Level, lines[i].Message));
        }
    }
}

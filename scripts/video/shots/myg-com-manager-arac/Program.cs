using System.Globalization;
using System.IO;
using System.Reflection;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using MyG.ComManager;
using MyG.ComManager.Core;
using MyG.ComManager.Core.Modbus;
using MyG.ComManager.Services;
using MyG.ComManager.ViewModels;

namespace MYG.Screenshots;

/// <summary>
/// MyG Com Manager tanıtım filmi ekranları (D:\Github\MyG.ComManager\tools\Screenshots aracının uyarlanmış kopyası).
/// Kullanım: dotnet run --project &lt;bu klasör&gt; -- &lt;çıktı klasörü&gt;
/// Hiçbir porta / ağa bağlanılmaz; tüm değerler demo verisidir. Görünen IP özel ağ demo adresidir.
/// Şablon dosyası yazılmaz (SaveTemplate tetiklenmez); şablon klasörü yolu genel biçimde gösterilir.
/// </summary>
internal static class Program
{
    private static Window _window = null!;
    private static Window _host = null!;
    private static string _out = "";

    [STAThread]
    private static int Main(string[] args)
    {
        _out = Path.GetFullPath(args.Length > 0 ? args[0] : "shots");
        try
        {
            Shot.Watchdog(120);
            Velopack.VelopackApp.Build().Run();
            Shot.UseResourcesOf(typeof(App).Assembly);
            var app = new App();
            app.InitializeComponent();
            Shot.SkipAppStartup();

            var log = new AppLog();
            var vm = new MainViewModel(log, new SettingsService(), new UpdateService(log));
            _window = new MainWindow(vm);
            SaveIcon(_window.Icon, Path.Combine(_out, "icon.png"));
            _host = Shot.Adopt(_window, 1240, 820);

            Demo.Common(vm);

            Demo.NoAnswer(vm);
            Save("00-cevap-yok.png");

            var combos = ScanPlan.Build(true, false, false);
            var target = combos.FindIndex(c => c.BaudRate == 19200 && c.Format == "8N1");
            Console.WriteLine($"plan: {combos.Count} kombinasyon, hedef sırası {target + 1}");
            // Tarama sırasında ilerleme satırı akar (gerçek ProgressText biçimi)
            var steps = new[] { 1, Math.Max(2, target / 3), Math.Max(3, target * 2 / 3), target };
            for (var i = 0; i < steps.Length; i++)
            {
                Demo.Scanning(vm, combos, steps[i]);
                Save($"1{i}-tara-{i}.png");
            }
            Demo.Found(vm, combos);
            Save("14-bulundu.png");

            Demo.ReadOk(vm);
            Save("15-oku.png");

            Demo.Bulk(vm);
            Save("16-toplu.png");

            // TCP alanları sekme satırına sığsın diye pencere genişletilir (1240'ta sekmeler üst üste biner)
            _host.Width = 1400;
            Shot.Pump(300);
            Demo.Tcp(vm);
            Save("17-tcp.png");

            _host.Height = 1000;
            Shot.Pump(300);
            Demo.Template(vm);
            Shot.Pump(300);
            FixTemplateFolder(_host);
            Save("18-sablon-trend.png");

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

    public static void Check(string name)
    {
        if (_window.FindName(name) is ToggleButton t) t.IsChecked = true;
    }

    private static void Save(string name)
    {
        Console.WriteLine("adım: " + name);
        Shot.Save(_host, Path.Combine(_out, name));
    }

    /// <summary>Uygulama penceresinin simgesi (kapanış için): en büyük karesi PNG olarak.</summary>
    private static void SaveIcon(ImageSource? icon, string path)
    {
        if (icon is null) { Console.WriteLine("simge yok"); return; }
        BitmapSource? best = null;
        if (icon is BitmapFrame bf && bf.Decoder is { } dec)
            best = dec.Frames.OrderByDescending(f => f.PixelWidth).First();
        best ??= icon as BitmapSource;
        if (best is null)
        {
            var dv = new DrawingVisual();
            using (var dc = dv.RenderOpen()) dc.DrawImage(icon, new Rect(0, 0, 256, 256));
            var rtb = new RenderTargetBitmap(256, 256, 96, 96, PixelFormats.Pbgra32);
            rtb.Render(dv);
            best = rtb;
        }
        var enc = new PngBitmapEncoder();
        enc.Frames.Add(BitmapFrame.Create(best));
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        using var fs = File.Create(path);
        enc.Save(fs);
        Console.WriteLine($"OK  {path}  ({best.PixelWidth}x{best.PixelHeight})");
    }

    /// <summary>Şablon klasörü satırı Windows kullanıcı adını içerir: README'deki genel yazımla değiştirilir.</summary>
    private static void FixTemplateFolder(DependencyObject root)
    {
        for (var i = 0; i < VisualTreeHelper.GetChildrenCount(root); i++)
        {
            var child = VisualTreeHelper.GetChild(root, i);
            if (child is TextBlock tb && tb.Text.StartsWith("Şablon klasörü:", StringComparison.Ordinal))
                tb.Text = @"Şablon klasörü: %AppData%\MYG TECH\ComManager\sablonlar";
            FixTemplateFolder(child);
        }
    }
}

internal static class Demo
{
    private static readonly DateTime T0 = DateTime.Today.AddHours(14).AddMinutes(6).AddSeconds(11);
    private static readonly TerminalFormat Hex = new() { ShowHex = true };
    private static readonly TerminalFormat Plain = new();

    private static byte[] Crc(byte[] body)
    {
        var c = Checksums.Crc16Modbus(body);
        return [.. body, (byte)(c & 0xFF), (byte)(c >> 8)];
    }

    private static byte[] ReadResponse(byte slave, byte fc, ushort[] regs)
    {
        var b = new List<byte> { slave, fc, (byte)(regs.Length * 2) };
        foreach (var r in regs) { b.Add((byte)(r >> 8)); b.Add((byte)r); }
        return Crc([.. b]);
    }

    public static void Common(MainViewModel vm)
    {
        vm.VersionText = "v2.1.5";
        vm.IsUpdateReady = false;
        vm.Mode = ConnectionMode.Serial;
        vm.Ports.Clear();
        vm.Ports.Add(new PortInfo("COM3", "Silicon Labs CP210x USB to UART Bridge", "Silicon Labs", "10C4", "EA60"));
        vm.Ports.Add(new PortInfo("COM5", "USB-SERIAL CH340", "wch.cn", "1A86", "7523"));
        vm.Ports.Add(new PortInfo("COM7", "USB Serial Port (RS485)", "FTDI", "0403", "6001"));
        vm.QuickCommands.Clear();
        vm.QuickCommands.Add(new QuickCommand { Name = "Durum", Payload = "STATUS?" });
        vm.QuickCommands.Add(new QuickCommand { Name = "Sürüm", Payload = "VER?" });
        vm.IsModbusPage = true;
        vm.SelectedPort = vm.Ports[2];
        vm.DataBits = 8;
        vm.StopBits = System.IO.Ports.StopBits.One;
        var m = vm.Modbus;
        m.ShowTraffic = true;
        m.PollText = "500";
        m.TimeoutText = "500";
        m.WordSwap = false;
        m.SkipEcho = false;
        m.Ascii = false;
        m.UseTcp = false;
        Program.Check("PageModbus");
    }

    private static void Serial(MainViewModel vm, int baud, System.IO.Ports.Parity parity, bool connected)
    {
        vm.BaudText = baud.ToString(CultureInfo.InvariantCulture);
        vm.Parity = parity;
        var f = parity == System.IO.Ports.Parity.Even ? "8E1" : "8N1";
        vm.State = connected ? LinkState.Connected : LinkState.Disconnected;
        vm.StateDetail = connected ? $"COM7 · {baud} {f} · USB Serial Port (RS485)" : "";
    }

    private static void View(ModbusViewModel m, ModbusView view, string radio)
    {
        m.View = view;
        Program.Check(radio);
    }

    /// <summary>Kanca: tahmin edilen ayarla (9600 8E1, slave 1) cihaz cevap vermiyor.</summary>
    public static void NoAnswer(MainViewModel vm)
    {
        Serial(vm, 9600, System.IO.Ports.Parity.Even, true);
        var m = vm.Modbus;
        View(m, ModbusView.Live, "ModbusLive");
        m.IsConnected = true;
        m.SlaveText = "1";
        m.Function = ModbusFunction.ReadHoldingRegisters;
        m.AddressText = "4096";
        m.QuantityText = "12";
        m.Format = ValueFormat.Int16;
        m.ShowDelta = true;
        m.WriteFunction = ModbusFunction.WriteSingleRegister;
        m.WriteAddressText = "4096";
        m.WriteValuesText = "";
        m.OkCount = 0;
        m.TimeoutCount = 6;
        m.ErrorCount = 0;
        m.LastOk = false;
        m.LastResult = "Zaman aşımı (500 ms): cevap yok — slave no, baud/parite, A/B kabloları, sonlandırma direncini kontrol et";
        m.Rows.Clear();
        m.Traffic.Clear();
        var req = ModbusRtu.ReadRequest(1, ModbusFunction.ReadHoldingRegisters, 0x1000, 12);
        var t = T0;
        for (var i = 0; i < 4; i++)
        {
            m.Traffic.Add(TerminalLine.Data(t = t.AddMilliseconds(500), LineKind.Tx, Hex, req));
            m.Traffic.Add(TerminalLine.Message(t = t.AddMilliseconds(500), LineKind.Warn, Hex, "Zaman aşımı (500 ms): cevap yok"));
        }
    }

    /// <summary>Otomatik algıla: tarama sürüyor (yalnız okuma sorgusu).</summary>
    public static void Scanning(MainViewModel vm, List<ScanCombo> combos, int done)
    {
        Serial(vm, 9600, System.IO.Ports.Parity.Even, false);
        var m = vm.Modbus;
        m.IsConnected = false;
        m.SlaveText = "1";
        View(m, ModbusView.Scan, "ModbusScanTab");
        var s = m.Scan!;
        s.ScanRtu = true;
        s.ScanAscii = false;
        s.ScanMks = false;
        s.FullBus = false;
        s.StopOnFirst = true;
        s.Hits.Clear();
        s.Log.Clear();
        var groups = combos.GroupBy(c => (c.BaudRate, c.DataBits, c.Parity, c.StopBits)).Count();
        s.Log.Add(TerminalLine.Message(T0.AddMinutes(1), LineKind.Info, Plain,
            $"COM7: {combos.Count} kombinasyon, {groups} hat ayarı denenecek. Yalnız okuma sorgusu gönderilir."));
        s.IsScanning = true;
        s.Progress = (double)done / combos.Count;
        s.ProgressText = $"{combos[done]}  ({done + 1}/{combos.Count})";
        s.Summary = "Seri portu seç (bağlı olması gerekmez), sonra Tara ya da Dinle.";
    }

    /// <summary>Cihaz bulundu: 19200 8N1, slave 2.</summary>
    public static void Found(MainViewModel vm, List<ScanCombo> combos)
    {
        var s = vm.Modbus.Scan!;
        var combo = combos.First(c => c.BaudRate == 19200 && c.Format == "8N1");
        var hit = new ScanHit { Combo = combo, Slave = 2, Result = "Normal cevap", Ms = 19 };
        s.Hits.Add(hit);
        s.Log.Add(TerminalLine.Message(T0.AddMinutes(1).AddSeconds(4), LineKind.Success, Plain,
            $"Bulundu: {hit.Settings} {hit.ProtocolLabel}, slave {hit.Slave} — {hit.Result}"));
        var summary = $"1 cihaz bulundu: {hit.Settings} {hit.ProtocolLabel}. Satırdaki 'Bağlan' ile bu ayarlarla bağlan.";
        s.Log.Add(TerminalLine.Message(T0.AddMinutes(1).AddSeconds(4), LineKind.Success, Plain, summary));
        s.IsScanning = false;
        s.Progress = 1;
        s.ProgressText = "Süre: 4.6 sn";
        s.Summary = summary;
    }

    private static readonly ushort[] Regs = [850, 848, 120, 35, 1, 3000, 2991, 0, 413, 65, 1, 7];

    /// <summary>"Bağlan" sonrası: bulunan ayarla register okuma.</summary>
    public static void ReadOk(MainViewModel vm)
    {
        Serial(vm, 19200, System.IO.Ports.Parity.None, true);
        var m = vm.Modbus;
        View(m, ModbusView.Live, "ModbusLive");
        m.IsConnected = true;
        m.SlaveText = "2";
        m.Function = ModbusFunction.ReadHoldingRegisters;
        m.AddressText = "4096";
        m.QuantityText = "12";
        m.Format = ValueFormat.Int16;
        m.ShowDelta = true;
        m.WriteAddressText = "4096";
        m.WriteValuesText = "860";
        m.OkCount = 214;
        m.TimeoutCount = 0;
        m.ErrorCount = 0;
        m.LastOk = true;
        m.LastResult = "Tamam · 21 ms";
        m.Rows.Clear();
        ushort[] first = [850, 847, 120, 35, 1, 3000, 2985, 0, 412, 65, 1, 7];
        for (var i = 0; i < Regs.Length; i++)
        {
            var a = (ushort)(0x1000 + i);
            var row = new ModbusRow(a, ModbusRtu.Reference(ModbusFunction.ReadHoldingRegisters, a), ModbusAddress.DeltaName(a, false), false);
            row.SetRaw(first[i], ((short)first[i]).ToString(CultureInfo.InvariantCulture), first: true);
            row.SetRaw(Regs[i], ((short)Regs[i]).ToString(CultureInfo.InvariantCulture), first: false);
            m.Rows.Add(row);
        }
        m.Traffic.Clear();
        var req = ModbusRtu.ReadRequest(2, ModbusFunction.ReadHoldingRegisters, 0x1000, 12);
        var t = T0.AddMinutes(2);
        for (var i = 0; i < 4; i++)
        {
            m.Traffic.Add(TerminalLine.Data(t = t.AddMilliseconds(500), LineKind.Tx, Hex, req));
            m.Traffic.Add(TerminalLine.Data(t = t.AddMilliseconds(21), LineKind.Rx, Hex, ReadResponse(2, 0x03, Regs)));
        }
    }

    /// <summary>Toplu aktarım: slave 2'den D0..D119 oku, slave 3'e yaz, geri okuyup doğrula.</summary>
    public static void Bulk(MainViewModel vm)
    {
        var m = vm.Modbus;
        View(m, ModbusView.Bulk, "ModbusBulkTab");
        m.IsConnected = true;
        m.BulkSlaveText = "2";
        m.BulkFunction = ModbusFunction.ReadHoldingRegisters;
        m.BulkAddressText = "D0";
        m.BulkCountText = "120";
        m.TargetSlaveText = "3";
        m.BulkSingleWrites = false;
        m.BulkBlockSizeText = "100";
        m.BulkVerify = true;
        m.Format = ValueFormat.Int16;
        m.BulkRows.Clear();
        var vals = new ushort[120];
        for (var i = 0; i < vals.Length; i++)
            vals[i] = i < Regs.Length ? Regs[i] : (ushort)((i * 37 + 11) % 400 + (i % 7 == 0 ? 1000 : 0));
        for (var i = 0; i < vals.Length; i++)
        {
            var r = new BulkRow((ushort)(0x1000 + i), vals[i], false, () => ValueFormat.Int16) { Status = BulkRowStatus.Verified };
            m.BulkRows.Add(r);
        }
        m.BulkInfo = $"120 register  ·  adres 4096–4215  ·  kaynak slave 2  ·  {ModbusRtu.FunctionLabel(ModbusFunction.ReadHoldingRegisters)}  ·  14:09:42";
        m.OkCount = 218;
        m.LastOk = true;
        m.LastResult = "Toplu yazma tamam ve doğrulandı: slave 3, 120 register";
        m.Traffic.Clear();
        var t = T0.AddMinutes(3);
        m.Traffic.Add(TerminalLine.Data(t = t.AddMilliseconds(400), LineKind.Tx, Hex, ModbusRtu.ReadRequest(2, ModbusFunction.ReadHoldingRegisters, 0x1000, 120)));
        m.Traffic.Add(TerminalLine.Message(t = t.AddMilliseconds(160), LineKind.Success, Hex, "Toplu okuma tamam: slave 2'den 120 register (1 istek)"));
        m.Traffic.Add(TerminalLine.Message(t = t.AddSeconds(9), LineKind.Success, Hex, "Toplu yazma tamam ve doğrulandı: slave 3, 120 register"));
    }

    /// <summary>Modbus TCP: aynı sayfa, IP + port 502 (demo özel ağ adresi).</summary>
    public static void Tcp(MainViewModel vm)
    {
        var m = vm.Modbus;
        View(m, ModbusView.Live, "ModbusLive");
        Serial(vm, 19200, System.IO.Ports.Parity.None, false);
        m.UseTcp = true;
        m.TcpHostText = "192.168.1.20";
        m.TcpPortText = "502";
        m.IsTcpConnected = true;
        m.SlaveText = "1";
        m.Function = ModbusFunction.ReadInputRegisters;
        m.AddressText = "0";
        m.QuantityText = "8";
        m.Format = ValueFormat.UInt16;
        m.ShowDelta = false;
        m.WriteFunction = ModbusFunction.WriteSingleRegister;
        m.WriteAddressText = "0";
        m.WriteValuesText = "";
        m.OkCount = 96;
        m.TimeoutCount = 0;
        m.ErrorCount = 0;
        m.LastOk = true;
        m.LastResult = "Tamam · 4 ms";
        ushort[] regs = [2301, 2298, 2305, 512, 498, 505, 4999, 1180];
        m.Rows.Clear();
        for (var i = 0; i < regs.Length; i++)
        {
            var a = (ushort)i;
            var row = new ModbusRow(a, ModbusRtu.Reference(ModbusFunction.ReadInputRegisters, a), null, false);
            row.SetRaw(regs[i], regs[i].ToString(CultureInfo.InvariantCulture), first: true);
            m.Rows.Add(row);
        }
        m.Traffic.Clear();
        var t = T0.AddMinutes(5);
        for (ushort id = 1; id <= 4; id++)
        {
            byte[] req = [(byte)(id >> 8), (byte)id, 0, 0, 0, 6, 1, 0x04, 0, 0, 0, 8];
            var pdu = new List<byte> { 1, 0x04, 16 };
            foreach (var r in regs) { pdu.Add((byte)(r >> 8)); pdu.Add((byte)r); }
            byte[] rsp = [(byte)(id >> 8), (byte)id, 0, 0, 0, (byte)pdu.Count, .. pdu];
            m.Traffic.Add(TerminalLine.Data(t = t.AddMilliseconds(500), LineKind.Tx, Hex, req));
            m.Traffic.Add(TerminalLine.Data(t = t.AddMilliseconds(4), LineKind.Rx, Hex, rsp));
        }
    }

    /// <summary>Cihaz şablonu + canlı trend (son 5 dk demo örnekleri: ayar değeri adımı, sıcaklık takibi).</summary>
    public static void Template(MainViewModel vm)
    {
        var m = vm.Modbus;
        m.UseTcp = false;
        Serial(vm, 19200, System.IO.Ports.Parity.None, true);
        m.IsConnected = true;
        m.SlaveText = "2";
        m.Templates.Clear();
        var tpl = new DeviceTemplate
        {
            Name = "Fırın sıcaklık kontrolü",
            Note = "Demo şablon: sıcaklık, ayar, çıkış",
            Rows =
            [
                new TemplateRow { Name = "Fırın sıcaklığı", Kind = TemplateKind.HoldingRegister, Address = "D100", Format = ValueFormat.Int16, Multiplier = 0.1, Unit = "°C", Chart = true },
                new TemplateRow { Name = "Ayar değeri", Kind = TemplateKind.HoldingRegister, Address = "D101", Format = ValueFormat.Int16, Multiplier = 0.1, Unit = "°C", Chart = true },
                new TemplateRow { Name = "Brülör çıkışı", Kind = TemplateKind.HoldingRegister, Address = "D102", Format = ValueFormat.UInt16, Multiplier = 1, Unit = "%", Chart = true },
                new TemplateRow { Name = "Fan çalışıyor", Kind = TemplateKind.Coil, Address = "M10", Format = ValueFormat.UInt16, Multiplier = 1, Unit = "" },
                new TemplateRow { Name = "Çalışma saati", Kind = TemplateKind.HoldingRegister, Address = "D200", Format = ValueFormat.UInt32, Multiplier = 1, Unit = "h" },
            ],
        };
        var entry = new TemplateEntry(tpl);
        m.Templates.Add(entry);
        m.SelectedTemplate = entry;
        View(m, ModbusView.Template, "ModbusTemplateTab");
        m.TrendWindowSeconds = 300;

        // Demo süreç: ayar 180 -> 240 °C adımı (t = -210 sn), sıcaklık birinci dereceden + küçük aşma ile izler
        var now = DateTime.Now;
        var rows = m.TemplateRows;
        double temp = 179.6, outp = 31;
        for (var k = 600; k >= 0; k--)
        {
            var at = now.AddSeconds(-k * 0.5);
            var sec = -k * 0.5;
            var sp = sec < -210 ? 180.0 : 240.0;
            var err = sp - temp;
            outp = Math.Clamp(31 + err * 2.4 + (sp - 180) * 0.25, 0, 100);
            temp += (outp - 31 - (temp - 180) * 0.25) * 0.012 + Math.Sin(k * 0.7) * 0.05;
            var shown = Math.Round(temp + Math.Sin(k * 1.3) * 0.15, 1);
            rows[0].Series!.Add(at, shown);
            rows[1].Series!.Add(at, sp);
            rows[2].Series!.Add(at, Math.Round(outp));
            if (k == 0)
            {
                Set(rows[0], [(ushort)(short)Math.Round(shown * 10)], now);
                Set(rows[1], [(ushort)(sp * 10)], now);
                Set(rows[2], [(ushort)Math.Round(outp)], now);
            }
        }
        Set(rows[3], [1], now);
        Set(rows[4], [0, 1284], now);
        m.OkCount = 1873;
        m.TimeoutCount = 0;
        m.ErrorCount = 0;
        m.LastOk = true;
        m.LastResult = "Şablon okundu: 5 değer (3 istek)";
    }

    private static void Set(TemplateRowVm row, ushort[] words, DateTime now)
        => row.SetValue(DeviceTemplateLogic.Evaluate(row.Model, words, false), now);
}

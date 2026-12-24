using System.IO;
using System.Reflection;
using System.Windows;
using System.Windows.Controls;
using MyG.MobileMonitor;
using MyG.MobileMonitor.Deck;

namespace MYG.Screenshots;

/// <summary>
/// Tanitim filmi icin Deck paneli duzenleyicisinin (DeckEditorWindow) goruntuleri: hazir panel (DeckTemplates.Default),
/// once "Ana" sayfa, sonra programa bagli sayfalar ("Bu programlar ondeyken ac"). Motor, ag, gercek ayar dosyasi kullanilmaz:
/// profil ve kisayol deposu gecici klasordeki bos dosyalardan acilir.
/// </summary>
internal static class Program
{
    private const BindingFlags Any = BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public;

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

            var tmp = Path.Combine(Path.GetTempPath(), "myg-mm-videoshots-" + Environment.ProcessId);
            Directory.CreateDirectory(tmp);
            var store = new DeckProfileStore(Path.Combine(tmp, "deck-profiles.json"));
            var shortcuts = new DeckShortcutStore(Path.Combine(tmp, "deck-shortcuts.json"));

            // Owner atanabilmesi icin ekran disinda acik bir sahip pencere
            var owner = new Window { Left = -32000, Top = -32000, Width = 10, Height = 10, ShowInTaskbar = false, ShowActivated = false, WindowStyle = WindowStyle.None };
            owner.Show();
            var editor = new DeckEditorWindow(owner, store, shortcuts);
            var list = (ListBox)typeof(DeckEditorWindow).GetField("_pageList", Any)!.GetValue(editor)!;
            var host = Shot.Adopt(editor, 1120, 740);

            var titles = store.Resolve(null).Content.Pages.Select(p => p.Title).ToList();
            Console.WriteLine("sayfalar: " + string.Join(" | ", titles));
            foreach (var (title, file) in new[] { ("Ana", "20-deck-ana.png"), ("Tarayıcı", "21-deck-tarayici.png"), ("VS Code", "22-deck-vscode.png"), ("ISPSoft", "23-deck-ispsoft.png") })
            {
                int i = titles.IndexOf(title);
                if (i < 0) throw new InvalidOperationException(title + " sayfasi yok");
                list.SelectedIndex = i;
                Shot.Pump(300);
                Console.WriteLine("adım: " + title);
                Shot.Save(host, Path.Combine(outDir, file));
            }
            try { Directory.Delete(tmp, true); } catch (IOException) { }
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

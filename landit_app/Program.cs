using System.Diagnostics;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class Program
{
    const string Hote = "landit.example";
    // Le même programme renommé LandIt_Demo.exe lance la visite guidée, avec ses données à part.
    static readonly bool Demo = Path.GetFileName(Environment.ProcessPath!).Contains("demo", StringComparison.OrdinalIgnoreCase);

    [STAThread]
    static void Main()
    {
        ApplicationConfiguration.Initialize();
        var web = new WebView2 { Dock = DockStyle.Fill };
        var fenetre = new Form
        {
            Text = Demo ? "Nextricks · Démo" : "Nextricks",
            Icon = Icon.ExtractAssociatedIcon(Environment.ProcessPath!),
            ClientSize = new Size(1280, 800),
            MinimumSize = new Size(360, 560),
            StartPosition = FormStartPosition.CenterScreen,
            WindowState = FormWindowState.Maximized,
        };
        fenetre.Controls.Add(web);
        fenetre.Load += async (_, _) =>
        {
            try { await Demarrer(web, fenetre); }
            catch (Exception e)
            {
                MessageBox.Show("Nextricks n'a pas pu démarrer.\n\n" + e.Message, "Nextricks", MessageBoxButtons.OK, MessageBoxIcon.Error);
                fenetre.Close();
            }
        };
        Application.Run(fenetre);
    }

    static async Task Demarrer(WebView2 web, Form fenetre)
    {
        var dossier = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), Demo ? "LandIt_Demo" : "LandIt");
        var page = Path.Combine(dossier, "page");
        Directory.CreateDirectory(page);
        using (var source = typeof(Program).Assembly.GetManifestResourceStream("index.html")!)
        using (var cible = File.Create(Path.Combine(page, "index.html")))
            source.CopyTo(cible);

        await web.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null, Path.Combine(dossier, "donnees")));
        var noyau = web.CoreWebView2;
        // Adresse interne fixe : la page garde ses données d'un lancement à l'autre.
        noyau.SetVirtualHostNameToFolderMapping(Hote, page, CoreWebView2HostResourceAccessKind.DenyCors);
        noyau.Settings.IsStatusBarEnabled = false;
        noyau.WebMessageReceived += (_, e) =>
        {
            if (Uri.TryCreate(e.Source, UriKind.Absolute, out var u) && u.Host == Hote)
                ChangerVue(fenetre, e.TryGetWebMessageAsString());
        };
        noyau.NewWindowRequested += (_, e) => { e.Handled = true; OuvrirDehors(e.Uri); };
        noyau.NavigationStarting += (_, e) =>
        {
            if (Uri.TryCreate(e.Uri, UriKind.Absolute, out var u) && u.Scheme.StartsWith("http") && u.Host != Hote)
            {
                e.Cancel = true;
                OuvrirDehors(e.Uri);
            }
        };
        noyau.Navigate($"https://{Hote}/index.html{(Demo ? "?demo" : "")}");
    }

    static void ChangerVue(Form f, string vue)
    {
        if (vue == "pc") { f.WindowState = FormWindowState.Maximized; return; }
        if (vue != "telephone") return;
        f.WindowState = FormWindowState.Normal;
        var ecran = Screen.FromControl(f).WorkingArea;
        var echelle = f.DeviceDpi / 96.0;
        f.ClientSize = new Size((int)(390 * echelle), (int)(844 * echelle));
        f.Height = Math.Min(f.Height, ecran.Height);
        f.Location = new Point(ecran.X + (ecran.Width - f.Width) / 2, ecran.Y + (ecran.Height - f.Height) / 2);
    }

    static void OuvrirDehors(string adresse)
    {
        if (Uri.TryCreate(adresse, UriKind.Absolute, out var u) && u.Scheme is "http" or "https")
            Process.Start(new ProcessStartInfo(u!.AbsoluteUri) { UseShellExecute = true });
    }
}

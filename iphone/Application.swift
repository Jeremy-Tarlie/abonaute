// Application iPhone et iPad : affiche l'interface et programme les rappels.
import UIKit
import UserNotifications
import WebKit

@main
final class Application: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    func application(_ application: UIApplication, configurationForConnecting session: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let configuration = UISceneConfiguration(name: nil, sessionRole: session.role)
        configuration.delegateClass = Fenetre.self
        return configuration
    }

    /// Un rappel s'affiche même si l'appli est ouverte.
    func userNotificationCenter(_ centre: UNUserNotificationCenter, willPresent notification: UNNotification,
                                withCompletionHandler repondre: @escaping (UNNotificationPresentationOptions) -> Void) {
        repondre([.banner, .list, .sound])
    }

    /// Rappel touché : montre l'abonnement concerné.
    func userNotificationCenter(_ centre: UNUserNotificationCenter, didReceive reponse: UNNotificationResponse,
                                withCompletionHandler repondre: @escaping () -> Void) {
        let abo = reponse.notification.request.content.userInfo["abo"] as? String
        DispatchQueue.main.async {
            if let abo = abo { Ecran.unique.ouvrir(abo) }
            repondre()
        }
    }
}

final class Fenetre: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let fenetre = UIWindow(windowScene: scene)
        fenetre.rootViewController = Ecran.unique
        fenetre.makeKeyAndVisible()
        window = fenetre
    }

    /// L'autorisation a pu changer dans les réglages de l'iPhone.
    func sceneWillEnterForeground(_ scene: UIScene) {
        Ecran.unique.relirePermission()
    }
}

final class Ecran: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    static let unique = Ecran()
    private static let nuit = UIColor(red: 0x10 / 255, green: 0x14 / 255, blue: 0x33 / 255, alpha: 1)
    private static let jour = UIColor(red: 0xec / 255, green: 0xef / 255, blue: 0xfc / 255, alpha: 1)
    private static let barreNuit = UIColor(red: 0x0b / 255, green: 0x0e / 255, blue: 0x27 / 255, alpha: 1)
    private static let rappelsMax = 64 // iOS n'en garde pas plus : les plus proches

    private let interface = Bundle.main.bundleURL.appendingPathComponent("interface")
    private let centre = UNUserNotificationCenter.current()
    private let bas = UIView() // sous la barre d'onglets, autour du trait d'accueil
    private var web: WKWebView?
    private var chargee = false
    private var clair = false
    private var aOuvrir: String? // abonnement d'un rappel touché avant la fin du chargement

    override var preferredStatusBarStyle: UIStatusBarStyle { clair ? .darkContent : .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Self.nuit
        bas.backgroundColor = Self.barreNuit
        lirePermission { permis in self.afficher(permis: permis) }
    }

    private func afficher(permis: Bool) {
        guard let source = Bundle.main.url(forResource: "pont", withExtension: "js"),
              let pont = try? String(contentsOf: source, encoding: .utf8) else { fatalError("pont.js manque") }
        let memoire = UserDefaults.standard.dictionary(forKey: "memoire") as? [String: String] ?? [:]
        let donnees: [String: Any] = ["memoire": memoire, "permis": permis]
        let script = "window.depart = \(json(donnees));\n" + pont

        let reglages = WKWebViewConfiguration()
        reglages.userContentController.add(self, name: "pont")
        reglages.userContentController.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        let web = WKWebView(frame: .zero, configuration: reglages)
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.contentInsetAdjustmentBehavior = .never
        self.web = web

        for vue in [web, bas] {
            vue.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(vue)
        }
        let zone = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: zone.topAnchor),
            web.bottomAnchor.constraint(equalTo: zone.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: zone.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: zone.trailingAnchor),
            bas.topAnchor.constraint(equalTo: zone.bottomAnchor),
            bas.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            bas.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            bas.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
        web.loadFileURL(interface.appendingPathComponent("index.html"), allowingReadAccessTo: interface)
    }

    // MARK: Page

    private func json(_ valeur: Any) -> String {
        guard let octets = try? JSONSerialization.data(withJSONObject: valeur) else { return "null" }
        return String(decoding: octets, as: UTF8.self)
    }

    /// Exécute du code, si la page est prête.
    private func dansLaPage(_ code: String) {
        if chargee { web?.evaluateJavaScript(code, completionHandler: nil) }
    }

    func ouvrir(_ abo: String) {
        guard chargee else { aOuvrir = abo; return }
        dansLaPage("pont.ouverture = \(json([abo]))[0]; ouvrirDepuisAndroid()")
    }

    func webView(_ web: WKWebView, didFinish navigation: WKNavigation!) {
        chargee = true
        if let abo = aOuvrir {
            aOuvrir = nil
            ouvrir(abo)
        }
    }

    /// Seuls les fichiers de l'appli : la page n'a pas besoin d'Internet.
    func webView(_ web: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.isFileURL == true ? .allow : .cancel)
    }

    /// iOS arrête parfois la page pour libérer de la mémoire.
    func webViewWebContentProcessDidTerminate(_ web: WKWebView) {
        chargee = false
        web.reload()
    }

    // MARK: Messages de pont.js

    func userContentController(_ controleur: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let valeurs = message.body as? [Any], let quoi = valeurs.first as? String else { return }
        let textes = valeurs.dropFirst().compactMap { $0 as? String }
        switch quoi {
        case "garder":
            if let memoire = valeurs.last as? [String: String] { UserDefaults.standard.set(memoire, forKey: "memoire") }
        case "planifier":
            if let liste = textes.first { planifier(liste) }
        case "demanderNotifications":
            centre.requestAuthorization(options: [.alert, .sound]) { _, _ in
                DispatchQueue.main.async { self.relirePermission() }
            }
        case "reglerNotifications":
            if let page = URL(string: UIApplication.openNotificationSettingsURLString) { UIApplication.shared.open(page) }
        case "sauvegarder":
            if textes.count == 2 { sauvegarder(textes[0], textes[1]) }
        case "partager":
            if let texte = textes.first {
                let partage = UIActivityViewController(activityItems: [texte], applicationActivities: nil)
                partage.popoverPresentationController?.sourceView = view // obligatoire sur iPad
                partage.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.maxY, width: 0, height: 0)
                present(partage, animated: true)
            }
        case "ouvrirLien":
            if let texte = textes.first, let lien = URL(string: texte), ["http", "https"].contains(lien.scheme) { UIApplication.shared.open(lien) }
        case "apparence":
            clair = textes.first == "clair"
            view.backgroundColor = clair ? Self.jour : Self.nuit
            bas.backgroundColor = clair ? .white : Self.barreNuit
            setNeedsStatusBarAppearanceUpdate()
        default:
            break
        }
    }

    private func sauvegarder(_ nom: String, _ contenu: String) {
        let fichier = FileManager.default.temporaryDirectory.appendingPathComponent((nom as NSString).lastPathComponent)
        do {
            try contenu.write(to: fichier, atomically: true, encoding: .utf8)
            present(UIDocumentPickerViewController(forExporting: [fichier], asCopy: true), animated: true)
        } catch {
            let alerte = UIAlertController(title: "La sauvegarde a échoué", message: error.localizedDescription, preferredStyle: .alert)
            alerte.addAction(UIAlertAction(title: "OK", style: .default))
            present(alerte, animated: true)
        }
    }

    // MARK: Rappels

    /// Faux seulement après un refus : avant la première demande, rien n'est bloqué.
    private func lirePermission(_ suite: @escaping (Bool) -> Void) {
        centre.getNotificationSettings { reglages in
            let permis = reglages.authorizationStatus != .denied
            DispatchQueue.main.async { suite(permis) }
        }
    }

    /// iOS refuse les rappels programmés avant l'accord : on les programme à nouveau.
    func relirePermission() {
        lirePermission { permis in self.dansLaPage("pont.permis = \(permis); planifier(); notificationsChangees()") }
    }

    private func planifier(_ liste: String) {
        guard let rappels = try? JSONSerialization.jsonObject(with: Data(liste.utf8)) as? [[String: Any]] else { return }
        centre.removeAllPendingNotificationRequests()
        for (i, rappel) in rappels.prefix(Self.rappelsMax).enumerated() { // déjà triés par date
            guard let quand = rappel["quand"] as? Double, let titre = rappel["titre"] as? String, let texte = rappel["texte"] as? String else { continue }
            let abo = rappel["id"] as? String ?? ""
            let contenu = UNMutableNotificationContent()
            contenu.title = titre
            contenu.body = texte
            contenu.sound = .default
            contenu.userInfo = ["abo": abo]
            let attente = max(1, quand / 1000 - Date().timeIntervalSince1970)
            // Identifiant propre au rappel : sinon il remplacerait une notification encore affichée
            centre.add(UNNotificationRequest(identifier: "\(Int(quand))-\(i)-\(abo)", content: contenu,
                                             trigger: UNTimeIntervalNotificationTrigger(timeInterval: attente, repeats: false)))
        }
    }
}

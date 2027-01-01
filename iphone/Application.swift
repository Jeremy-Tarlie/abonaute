// Application iPhone et iPad : affiche l'interface et programme les rappels.
import LocalAuthentication
import UIKit
import UserNotifications
import WidgetKit
import WebKit

/// Texte dans la langue choisie dans l'appli, ou sinon celle de l'iPhone.
func dit(_ francais: String, _ anglais: String) -> String {
    let memoire = UserDefaults.standard.dictionary(forKey: "memoire") as? [String: String]
    let reglages = memoire?["reglages"].flatMap { try? JSONSerialization.jsonObject(with: Data($0.utf8)) as? [String: Any] }
    return Langues.dit(Langues.connue(reglages?["langue"] as? String), francais, anglais)
}

/// Boutons sous les rappels. L'appli s'ouvre pour noter une résiliation, pas pour redire un rappel demain.
func poserBoutons() {
    let demain = UNNotificationAction(identifier: "demain", title: dit("Me le redire demain", "Remind me tomorrow"), options: [])
    let boutons = ["fini": dit("C'est résilié", "It's cancelled"), "resilier": dit("Je veux le résilier", "I want to cancel")]
    var categories: Set<UNNotificationCategory> = [UNNotificationCategory(identifier: "+demain", actions: [demain], intentIdentifiers: [])]
    for (faire, titre) in boutons {
        let bouton = UNNotificationAction(identifier: faire, title: titre, options: [.foreground])
        categories.insert(UNNotificationCategory(identifier: faire, actions: [bouton], intentIdentifiers: []))
        categories.insert(UNNotificationCategory(identifier: faire + "+demain", actions: [bouton, demain], intentIdentifiers: []))
    }
    UNUserNotificationCenter.current().setNotificationCategories(categories)
}

/// Rappels à redire demain : iOS les programme, l'appli en garde une copie car elle reprogramme tout à chaque changement.
enum Reports {
    static let jour = 24.0 * 60 * 60 * 1000

    static var liste: [[String: Any]] {
        get { UserDefaults.standard.array(forKey: "reports") as? [[String: Any]] ?? [] }
        set { UserDefaults.standard.set(newValue, forKey: "reports") }
    }

    static var maintenant: Double { Date().timeIntervalSince1970 * 1000 }

    static func ajouter(_ rappel: [String: Any], suite: @escaping () -> Void) {
        var rappel = rappel
        rappel["quand"] = maintenant + jour
        liste = liste.filter { ($0["quand"] as? Double ?? 0) > maintenant } + [rappel]
        guard let demande = demande(rappel, "demain-\(Int(maintenant))") else { suite(); return }
        UNUserNotificationCenter.current().add(demande) { _ in suite() }
    }

    /// Garde ceux dont les abonnements ont encore des rappels.
    static func trier(selon rappels: [[String: Any]]) -> [[String: Any]] {
        guard !liste.isEmpty else { return [] }
        let connus = Set(rappels.flatMap(abonnements))
        liste = liste.filter { ($0["quand"] as? Double ?? 0) > maintenant && connus.isSuperset(of: abonnements($0)) }
        return liste
    }

    private static func abonnements(_ rappel: [String: Any]) -> [String] {
        rappel["ids"] as? [String] ?? [rappel["id"] as? String ?? ""]
    }

    static func demande(_ rappel: [String: Any], _ identifiant: String) -> UNNotificationRequest? {
        guard let quand = rappel["quand"] as? Double, let titre = rappel["titre"] as? String, let texte = rappel["texte"] as? String else { return nil }
        let contenu = UNMutableNotificationContent()
        contenu.title = titre
        contenu.body = texte
        contenu.sound = .default
        contenu.userInfo = ["abo": rappel["id"] as? String ?? "", "rappel": rappel]
        // Le lendemain, le prélèvement sera peut-être passé : inutile de le redire
        let redire = quand + jour < (rappel["jusqua"] as? Double ?? 0)
        contenu.categoryIdentifier = (rappel["faire"] as? String ?? "") + (redire ? "+demain" : "")
        return UNNotificationRequest(identifier: identifiant, content: contenu,
                                     trigger: UNTimeIntervalNotificationTrigger(timeInterval: max(1, (quand - maintenant) / 1000), repeats: false))
    }
}

@main
final class Application: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        let centre = UNUserNotificationCenter.current()
        centre.delegate = self
        poserBoutons()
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
        let infos = reponse.notification.request.content.userInfo
        if reponse.actionIdentifier == "demain" {
            if let rappel = infos["rappel"] as? [String: Any] { Reports.ajouter(rappel, suite: repondre) } else { repondre() }
            return
        }
        let abo = infos["abo"] as? String
        let faire = ["fini", "resilier"].contains(reponse.actionIdentifier) ? reponse.actionIdentifier : nil
        DispatchQueue.main.async {
            if let abo = abo { Ecran.unique.ouvrir(abo, faire: faire) }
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
        Ecran.unique.revenir()
    }

    func sceneDidEnterBackground(_ scene: UIScene) {
        Ecran.unique.quitter()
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
    private var aOuvrir: (abo: String, faire: String?)? // rappel touché avant la fin du chargement
    private var rideau: UIView? // cache l'appli verrouillée
    private var quittee: Date?
    private var question = false // l'iPhone demande déjà le visage ou le code
    private var verrouActif: Bool { UserDefaults.standard.bool(forKey: "verrou") }

    override var preferredStatusBarStyle: UIStatusBarStyle { clair ? .darkContent : .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Self.nuit
        bas.backgroundColor = Self.barreNuit
        if verrouActif { baisserRideau(); deverrouiller() }
        lirePermission { permis in self.afficher(permis: permis) }
    }

    private func afficher(permis: Bool) {
        guard let source = Bundle.main.url(forResource: "pont", withExtension: "js"),
              let pont = try? String(contentsOf: source, encoding: .utf8) else { fatalError("pont.js manque") }
        let memoire = UserDefaults.standard.dictionary(forKey: "memoire") as? [String: String] ?? [:]
        let donnees: [String: Any] = ["memoire": memoire, "permis": permis, "verrou": verrouActif,
                                      "verrouPossible": LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: nil)]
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
        if let rideau = rideau { view.bringSubviewToFront(rideau) }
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

    func ouvrir(_ abo: String, faire: String? = nil) {
        guard chargee else { aOuvrir = (abo, faire); return }
        if let faire = faire { dansLaPage("pont.actions.push(\(json(["id": abo, "faire": faire]))); actionsLues()") }
        dansLaPage("pont.ouverture = \(json([abo]))[0]; ouvrirDepuisAndroid()")
    }

    func webView(_ web: WKWebView, didFinish navigation: WKNavigation!) {
        chargee = true
        if let rappel = aOuvrir {
            aOuvrir = nil
            ouvrir(rappel.abo, faire: rappel.faire)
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
        case "widget":
            if let donnees = textes.first { ecrireWidget(donnees) }
        case "demanderNotifications":
            centre.requestAuthorization(options: [.alert, .sound]) { _, _ in
                DispatchQueue.main.async { self.relirePermission() }
            }
        case "reglerNotifications":
            var adresse = UIApplication.openSettingsURLString // avant iOS 16, seulement les réglages de l'appli
            if #available(iOS 16.0, *) { adresse = UIApplication.openNotificationSettingsURLString }
            if let page = URL(string: adresse) { UIApplication.shared.open(page) }
        case "sauvegarder":
            if textes.count == 2 { sauvegarder(textes[0], textes[1]) }
        case "partager":
            if let texte = textes.first { partager(texte) }
        case "partagerFichier":
            guard textes.count == 2, let octets = Data(base64Encoded: textes[1]) else { return }
            viderTemporaire()
            let fichier = FileManager.default.temporaryDirectory.appendingPathComponent((textes[0] as NSString).lastPathComponent)
            if (try? octets.write(to: fichier, options: .atomic)) != nil { partager(fichier) }
        case "reglerVerrou":
            if textes.first == "oui" {
                reconnaitre { reconnu in
                    if reconnu { UserDefaults.standard.set(true, forKey: "verrou") }
                    self.dansLaPage("pont.verrou = \(reconnu); verrouChange()")
                }
            } else {
                UserDefaults.standard.set(false, forKey: "verrou")
                dansLaPage("pont.verrou = false")
            }
        case "ouvrirLien":
            if let texte = textes.first, let lien = URL(string: texte), ["http", "https"].contains(lien.scheme) { UIApplication.shared.open(lien) }
        case "lirePage":
            if let adresse = textes.first { lirePage(adresse) }
        case "vibrer":
            if let motif = textes.first { vibrer(motif) }
        case "apparence":
            clair = textes.first == "clair"
            view.backgroundColor = clair ? Self.jour : Self.nuit
            bas.backgroundColor = clair ? .white : Self.barreNuit
            setNeedsStatusBarAppearanceUpdate()
        default:
            break
        }
    }

    /// Sites de pages.js : l'appli n'ouvre que ceux livrés avec elle.
    private lazy var sites: Set<String> = {
        let fichier = interface.appendingPathComponent("js/pages.js")
        guard let texte = try? String(contentsOf: fichier, encoding: .utf8) else { return [] }
        return Set(texte.components(separatedBy: "\"https://").dropFirst().compactMap { $0.components(separatedBy: "/").first })
    }()

    /// Télécharge une page officielle de prix, sans cookie, et la rend à lecteur.js.
    private func lirePage(_ adresse: String) {
        guard let url = URL(string: adresse), url.scheme == "https", let site = url.host, sites.contains(site) else { return }
        var demande = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 30)
        demande.setValue("Mozilla/5.0 (compatible; Abonaute)", forHTTPHeaderField: "User-Agent")
        let permis = sites
        let session = URLSession(configuration: .ephemeral)
        session.dataTask(with: demande) { octets, reponse, _ in
            guard let octets = octets, octets.count < 4_000_000, let http = reponse as? HTTPURLResponse, http.statusCode == 200,
                  let fin = http.url?.host, permis.contains(fin) else { return }
            let texte = String(decoding: octets, as: UTF8.self)
            DispatchQueue.main.async {
                let valeurs = self.json([adresse, texte])
                self.dansLaPage("pageLue(...\(valeurs))")
            }
        }.resume()
        session.finishTasksAndInvalidate()
    }

    /// motif : vibration, pause, vibration… en millisecondes. L'iPhone ne règle pas la durée d'un choc, mais sa force.
    private func vibrer(_ motif: String) {
        var attente = 0
        for (rang, duree) in motif.split(separator: ",").prefix(10).compactMap({ Int($0) }).enumerated() {
            if rang % 2 == 0 && duree > 0 {
                let style: UIImpactFeedbackGenerator.FeedbackStyle = duree < 20 ? .light : duree < 45 ? .medium : .heavy
                DispatchQueue.main.asyncAfter(deadline: .now() + .milliseconds(attente)) {
                    UIImpactFeedbackGenerator(style: style).impactOccurred()
                }
            }
            attente += min(max(duree, 0), 1000)
        }
    }

    private func partager(_ quoi: Any) {
        let partage = UIActivityViewController(activityItems: [quoi], applicationActivities: nil)
        partage.popoverPresentationController?.sourceView = view // obligatoire sur iPad
        partage.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.maxY, width: 0, height: 0)
        present(partage, animated: true)
    }

    /// Une sauvegarde déjà envoyée ne doit pas rester dans les fichiers temporaires.
    private func viderTemporaire() {
        let dossier = FileManager.default.temporaryDirectory
        for fichier in (try? FileManager.default.contentsOfDirectory(at: dossier, includingPropertiesForKeys: nil)) ?? []
        where ["json", "png", "ics"].contains(fichier.pathExtension) { try? FileManager.default.removeItem(at: fichier) }
    }

    private func sauvegarder(_ nom: String, _ contenu: String) {
        viderTemporaire()
        let fichier = FileManager.default.temporaryDirectory.appendingPathComponent((nom as NSString).lastPathComponent)
        do {
            try contenu.write(to: fichier, atomically: true, encoding: .utf8)
            present(UIDocumentPickerViewController(forExporting: [fichier], asCopy: true), animated: true)
        } catch {
            let alerte = UIAlertController(title: dit("La sauvegarde a échoué", "Backup failed"), message: error.localizedDescription, preferredStyle: .alert)
            alerte.addAction(UIAlertAction(title: "OK", style: .default))
            present(alerte, animated: true)
        }
    }

    // MARK: Verrou

    private func reconnaitre(_ suite: @escaping (Bool) -> Void) {
        LAContext().evaluatePolicy(.deviceOwnerAuthentication, localizedReason: dit("Pour voir tes abonnements", "To see your subscriptions")) { reconnu, _ in
            DispatchQueue.main.async { suite(reconnu) }
        }
    }

    /// Cache aussi l'image gardée par iOS dans la liste des applis.
    func quitter() {
        guard verrouActif else { return }
        if rideau == nil { quittee = Date() }
        baisserRideau()
    }

    func revenir() {
        guard rideau != nil else { return }
        // Pas de question pour un aller-retour rapide
        if let quittee = quittee, Date().timeIntervalSince(quittee) < 60 { leverRideau() } else { deverrouiller() }
    }

    @objc private func deverrouiller() {
        guard !question else { return }
        // Plus aucun code sur l'iPhone : le verrou ne protégerait rien
        guard LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: nil) else { leverRideau(); return }
        question = true
        reconnaitre { reconnu in
            self.question = false
            if reconnu { self.leverRideau() } else { self.quittee = nil }
        }
    }

    private func leverRideau() {
        rideau?.removeFromSuperview()
        rideau = nil
    }

    private func baisserRideau() {
        guard rideau == nil else { return }
        let vue = UIView(frame: view.bounds)
        vue.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        vue.backgroundColor = Self.nuit
        vue.accessibilityViewIsModal = true // VoiceOver ne lit pas la page cachée
        view.endEditing(true)
        let bouton = UIButton(type: .system)
        bouton.setTitle(dit("Déverrouiller Abonaute", "Unlock Abonaute"), for: .normal)
        bouton.setTitleColor(.white, for: .normal)
        bouton.titleLabel?.font = .systemFont(ofSize: 20, weight: .semibold)
        bouton.addTarget(self, action: #selector(deverrouiller), for: .touchUpInside)
        bouton.translatesAutoresizingMaskIntoConstraints = false
        vue.addSubview(bouton)
        NSLayoutConstraint.activate([bouton.centerXAnchor.constraint(equalTo: vue.centerXAnchor), bouton.centerYAnchor.constraint(equalTo: vue.centerYAnchor)])
        view.addSubview(vue)
        rideau = vue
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
        poserBoutons() // la langue a pu changer
        centre.removeAllPendingNotificationRequests()
        let quand = { (r: [String: Any]) in r["quand"] as? Double ?? 0 }
        let tous = (rappels + Reports.trier(selon: rappels)).sorted { quand($0) < quand($1) }
        for (i, rappel) in tous.prefix(Self.rappelsMax).enumerated() {
            // Identifiant propre au rappel : sinon il remplacerait une notification encore affichée
            if let demande = Reports.demande(rappel, "\(Int(quand(rappel)))-\(i)-\(rappel["id"] as? String ?? "")") { centre.add(demande) }
        }
    }

    // MARK: Widget

    /// Le widget est un programme à part : il lit ce fichier, dans un dossier commun aux deux (voir Widget.swift).
    private func ecrireWidget(_ donnees: String) {
        guard let fichier = Partage.fichier, (try? String(contentsOf: fichier, encoding: .utf8)) != donnees else { return }
        try? donnees.write(to: fichier, atomically: true, encoding: .utf8)
        WidgetCenter.shared.reloadAllTimelines()
    }
}

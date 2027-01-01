// Dossier commun à l'appli et à son widget. Compilé dans les deux.
import Foundation

/// Textes de langues/natif.json, le même fichier que sur Android : par langue, le français et sa traduction.
enum Langues {
    static let textes: [String: [String: String]] = {
        // Dans l'appli, avec l'interface ; dans le widget, à côté de lui (build.sh)
        guard let f = Bundle.main.url(forResource: "natif", withExtension: "json", subdirectory: "interface/langues") ?? Bundle.main.url(forResource: "natif", withExtension: "json"),
              let d = try? Data(contentsOf: f) else { return [:] }
        return (try? JSONSerialization.jsonObject(with: d) as? [String: [String: String]]) ?? [:]
    }()

    /// La langue demandée si l'appli la parle, sinon celle de l'iPhone, sinon l'anglais.
    static func connue(_ voulue: String?) -> String {
        for langue in [voulue ?? "auto"] + Locale.preferredLanguages.map({ String($0.prefix(2)) }) where langue == "fr" || langue == "en" || textes[langue] != nil { return langue }
        return "en"
    }

    static func dit(_ langue: String, _ francais: String, _ anglais: String) -> String {
        langue == "fr" ? francais : textes[langue]?[francais] ?? anglais
    }

    /// Pour écrire les dates comme dans la langue de l'appli.
    static func region(_ langue: String) -> Locale { Locale(identifier: langue == "en" ? "en_GB" : langue + "_" + langue.uppercased()) }
}

enum Partage {
    /// AltStore et Sideloadly renomment le groupe en signant l'appli, et notent son nouveau nom dans Info.plist.
    static var fichier: URL? {
        let groupes = (Bundle.main.object(forInfoDictionaryKey: "ALTAppGroups") as? [String] ?? []) + ["group.fr.perso.mesabos"]
        for groupe in groupes {
            if let dossier = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: groupe) { return dossier.appendingPathComponent("widget.json") }
        }
        return nil
    }
}

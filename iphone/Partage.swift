// Dossier commun à l'appli et à son widget. Compilé dans les deux.
import Foundation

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

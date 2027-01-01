// Widget iPhone et iPad : total, prochains prélèvements et constellation.
// La page prépare tout (pourWidget dans interface/js/donnees.js) ; ici, on choisit ce qui est encore à venir et on dessine.
import SwiftUI
import WidgetKit

struct Donnees: Decodable {
    struct Prochain: Decodable { let id: String, jour: String, nom: String, prix: String, couleur: String }
    struct Ciel: Decodable {
        struct Etoile: Decodable { let id: String, couleur: String, rayon: Double }
        let nom: String, points: [[Double]], traits: [[Int]], etoiles: [Etoile]
    }
    struct Budget: Decodable { let part: Double, texte: String }
    struct Accents: Decodable { let sombre: String, clair: String }
    let total: String, sous: String, langue: String, theme: String
    let prochains: [Prochain], ciel: Ciel?, budget: Budget?, accents: Accents

    static func lire() -> Donnees? {
        guard let fichier = Partage.fichier, let octets = try? Data(contentsOf: fichier) else { return nil }
        return try? JSONDecoder().decode(Donnees.self, from: octets)
    }
}

extension Color {
    /// « #rrggbb »
    init(hexa: String) {
        let n = UInt32(hexa.dropFirst(), radix: 16) ?? 0xffffff
        self.init(red: Double(n >> 16 & 255) / 255, green: Double(n >> 8 & 255) / 255, blue: Double(n & 255) / 255)
    }
}

func dateDe(_ jour: String) -> Date? {
    let n = jour.split(separator: "-").compactMap { Int($0) }
    guard n.count == 3 else { return nil }
    return Calendar.current.date(from: DateComponents(year: n[0], month: n[1], day: n[2]))
}

struct Moment: TimelineEntry {
    let date: Date
    let donnees: Donnees?

    var venir: [Donnees.Prochain] {
        let minuit = Calendar.current.startOfDay(for: date)
        return (donnees?.prochains ?? []).filter { dateDe($0.jour).map { $0 >= minuit } ?? false }
    }
}

struct Horaire: TimelineProvider {
    func placeholder(in context: Context) -> Moment { Moment(date: Date(), donnees: nil) }
    func getSnapshot(in context: Context, completion: @escaping (Moment) -> Void) { completion(Moment(date: Date(), donnees: Donnees.lire())) }

    /// Une image par jour : le widget reste juste même si l'appli n'est pas ouverte.
    func getTimeline(in context: Context, completion: @escaping (Timeline<Moment>) -> Void) {
        let donnees = Donnees.lire(), minuit = Calendar.current.startOfDay(for: Date())
        let jours = (1...14).compactMap { Calendar.current.date(byAdding: .day, value: $0, to: minuit) }
        completion(Timeline(entries: ([Date()] + jours).map { Moment(date: $0, donnees: donnees) }, policy: .atEnd))
    }
}

struct Vue: View {
    enum Taille { case petit, moyen, grand, verrou }
    let moment: Moment
    let taille: Taille
    @Environment(\.colorScheme) private var apparence

    private var clair: Bool { moment.donnees.map { $0.theme == "clair" || ($0.theme == "auto" && apparence == .light) } ?? false }
    private var encre: Color { clair ? Color(hexa: "#161b45") : .white }
    private var doux: Color { clair ? Color(hexa: "#545c86") : Color(hexa: "#b4bbdf") }
    private var accent: Color { moment.donnees.map { Color(hexa: clair ? $0.accents.clair : $0.accents.sombre) } ?? .yellow }
    private var langue: String { Langues.connue(moment.donnees?.langue) }
    private func dit(_ francais: String, _ anglais: String) -> String { Langues.dit(langue, francais, anglais) }

    private func quand(_ p: Donnees.Prochain) -> String {
        guard let jour = dateDe(p.jour) else { return "" }
        let ecart = Calendar.current.dateComponents([.day], from: Calendar.current.startOfDay(for: moment.date), to: jour).day ?? 0
        if ecart == 0 { return dit("Aujourd'hui", "Today").lowercased() }
        if ecart == 1 { return dit("Demain", "Tomorrow").lowercased() }
        let f = DateFormatter()
        f.locale = Langues.region(langue)
        f.setLocalizedDateFormatFromTemplate("d MMM")
        return f.string(from: jour)
    }

    var body: some View {
        if let d = moment.donnees {
            switch taille {
            case .petit: petit(d)
            case .moyen: moyen(d)
            case .grand: grand(d)
            case .verrou: verrou
            }
        } else {
            Text("Ouvre Abonaute une fois pour remplir le widget.\nOpen Abonaute once to fill the widget.")
                .font(.caption2).multilineTextAlignment(.center).foregroundColor(taille == .verrou ? .primary : encre)
        }
    }

    private func entete(_ d: Donnees) -> some View {
        VStack(alignment: .leading, spacing: 1) {
            Text(d.total).font(.system(size: 26, weight: .bold, design: .rounded)).foregroundColor(accent).lineLimit(1).minimumScaleFactor(0.6)
            Text(d.sous).font(.system(size: 12)).foregroundColor(doux).lineLimit(2).minimumScaleFactor(0.8)
        }
    }

    private func ligne(_ p: Donnees.Prochain) -> some View {
        HStack(spacing: 8) {
            Circle().fill(Color(hexa: p.couleur)).frame(width: 9, height: 9)
            VStack(alignment: .leading, spacing: 0) {
                Text(p.nom).font(.system(size: 14, weight: .semibold)).foregroundColor(encre).lineLimit(1)
                Text(quand(p)).font(.system(size: 11)).foregroundColor(doux).lineLimit(1)
            }
            Spacer(minLength: 4)
            Text(p.prix).font(.system(size: 14, weight: .semibold)).foregroundColor(encre).lineLimit(1).minimumScaleFactor(0.7)
        }
    }

    @ViewBuilder private func lignes(_ n: Int) -> some View {
        let L = Array(moment.venir.prefix(n))
        if L.isEmpty {
            Text(dit("Rien à venir", "Nothing coming up")).font(.system(size: 13)).foregroundColor(doux)
        } else {
            VStack(spacing: 9) { ForEach(L.indices, id: \.self) { i in ligne(L[i]) } }
        }
    }

    private func petit(_ d: Donnees) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            entete(d)
            Spacer(minLength: 6)
            if let p = moment.venir.first {
                HStack(spacing: 6) {
                    Circle().fill(Color(hexa: p.couleur)).frame(width: 9, height: 9)
                    Text(p.nom).font(.system(size: 14, weight: .semibold)).foregroundColor(encre).lineLimit(1)
                }
                Text("\(p.prix), \(quand(p))").font(.system(size: 12)).foregroundColor(doux).lineLimit(1).minimumScaleFactor(0.7)
            }
        }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }

    private func moyen(_ d: Donnees) -> some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 6) {
                entete(d)
                if let ciel = d.ciel { dessin(ciel) } else { Spacer(minLength: 0) }
            }.frame(width: 118, alignment: .leading)
            lignes(3).frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    private func grand(_ d: Donnees) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            entete(d)
            if let ciel = d.ciel { dessin(ciel) } else { Spacer(minLength: 0) }
            if let b = d.budget {
                VStack(alignment: .leading, spacing: 4) {
                    GeometryReader { g in
                        Capsule().fill(doux.opacity(0.25))
                        Capsule().fill(b.part > 1 ? Color(hexa: clair ? "#c9303c" : "#ff8a8f") : accent).frame(width: g.size.width * min(1, max(0.02, b.part)))
                    }.frame(height: 6)
                    Text(b.texte).font(.system(size: 12)).foregroundColor(doux).lineLimit(1)
                }
            }
            lignes(3)
        }
    }

    /// Écran verrouillé : iOS y choisit les couleurs.
    @ViewBuilder private var verrou: some View {
        if let p = moment.venir.first {
            VStack(alignment: .leading, spacing: 0) {
                Text(p.nom).font(.headline).lineLimit(1)
                Text(p.prix).lineLimit(1)
                Text(quand(p)).foregroundColor(.secondary).lineLimit(1)
            }.frame(maxWidth: .infinity, alignment: .leading)
        } else {
            Text(dit("Rien à venir", "Nothing coming up"))
        }
    }

    /// Même dessin que sur l'accueil : traits, étoiles colorées, et un halo autour de la prochaine prélevée.
    private func dessin(_ ciel: Donnees.Ciel) -> some View {
        let premier = moment.venir.first?.id
        return Canvas { toile, place in
            let points = ciel.points.filter { $0.count == 2 }
            guard !points.isEmpty, points.count == ciel.points.count else { return }
            let xs = points.map { $0[0] }, ys = points.map { $0[1] }
            let x0 = xs.min()!, x1 = xs.max()!, y0 = ys.min()!, y1 = ys.max()!, marge = 14.0
            let e = min((place.width - marge * 2) / max(1, x1 - x0), (place.height - marge * 2) / max(1, y1 - y0))
            let P = points.map { CGPoint(x: ($0[0] - (x0 + x1) / 2) * e + place.width / 2, y: ($0[1] - (y0 + y1) / 2) * e + place.height / 2) }
            for trait in ciel.traits {
                var chemin = Path()
                chemin.addLines(trait.filter { P.indices.contains($0) }.map { P[$0] })
                toile.stroke(chemin, with: .color(doux.opacity(0.55)), style: StrokeStyle(lineWidth: 1.3, lineCap: .round, lineJoin: .round))
            }
            let k = min(1, min(place.width, place.height) / 110) // étoiles plus petites dans un petit dessin
            for (i, etoile) in ciel.etoiles.enumerated() where i < P.count {
                let r = (etoile.rayon * 0.72 + 1) * k, rond = { (r: Double) in Path(ellipseIn: CGRect(x: P[i].x - r, y: P[i].y - r, width: r * 2, height: r * 2)) }
                if etoile.id == premier { toile.fill(rond(r + 5 * k), with: .color(accent.opacity(0.35))) }
                toile.fill(rond(r), with: .color(Color(hexa: etoile.couleur)))
            }
        }.frame(maxWidth: .infinity, maxHeight: .infinity).accessibilityLabel(ciel.nom)
    }
}

#if os(iOS)
struct Cadre: View {
    let moment: Moment
    @Environment(\.widgetFamily) private var famille

    private var vue: Vue {
        switch famille {
        case .systemMedium: return Vue(moment: moment, taille: .moyen)
        case .systemLarge, .systemExtraLarge: return Vue(moment: moment, taille: .grand)
        default: return Vue(moment: moment, taille: verrou ? .verrou : .petit)
        }
    }

    /// L'écran verrouillé n'a de widgets que depuis iOS 16.
    private var verrou: Bool {
        if #available(iOS 16.0, *) { return famille == .accessoryRectangular }
        return false
    }

    var body: some View { Fond(vue: vue, verrou: verrou) }
}

/// Le thème « auto » suit l'appareil : le fond doit lire la même apparence que le texte.
private struct Fond: View {
    let vue: Vue
    let verrou: Bool

    var body: some View {
        if #available(iOS 17.0, *) {
            vue.containerBackground(for: .widget) { if !verrou { CouleurDeFond(moment: vue.moment) } }
        } else if verrou {
            vue
        } else {
            vue.padding(16).frame(maxWidth: .infinity, maxHeight: .infinity).background(CouleurDeFond(moment: vue.moment))
        }
    }
}

private struct CouleurDeFond: View {
    let moment: Moment
    @Environment(\.colorScheme) private var apparence

    var body: some View {
        let theme = moment.donnees?.theme ?? "sombre"
        Color(hexa: theme == "clair" || (theme == "auto" && apparence == .light) ? "#f3f5ff" : "#101433")
    }
}

@main
struct WidgetAbonaute: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "abonaute", provider: Horaire()) { Cadre(moment: $0) }
            .configurationDisplayName("Abonaute")
            .description(Langues.dit(Langues.connue(nil), "Ton total et tes prochains prélèvements.", "Your total and upcoming payments."))
            .supportedFamilies(familles)
    }

    private var familles: [WidgetFamily] {
        if #available(iOS 16.0, *) { return [.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular] }
        return [.systemSmall, .systemMedium, .systemLarge]
    }
}
#endif

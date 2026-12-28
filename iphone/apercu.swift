// Dessine le widget dans une image, sur Mac, avec des données d'exemple : sert à vérifier son apparence sans iPhone.
// swiftc -o apercu iphone/Partage.swift iphone/Widget.swift iphone/apercu.swift && ./apercu iphone/apercu.json apercu.png
import SwiftUI

@main
struct Apercu {
    @MainActor static func main() throws {
        let donnees = try JSONDecoder().decode(Donnees.self, from: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])))
        // La veille du premier prélèvement : l'exemple ne vieillit pas
        let moment = Moment(date: dateDe(donnees.prochains[0].jour)!.addingTimeInterval(-43200), donnees: donnees)
        let carte = { (taille: Vue.Taille, l: CGFloat, h: CGFloat) in
            Vue(moment: moment, taille: taille).padding(16).frame(width: l, height: h).background(Color(hexa: donnees.theme == "clair" ? "#f3f5ff" : "#101433")).clipShape(RoundedRectangle(cornerRadius: 24))
        }
        let tout = VStack(spacing: 20) {
            carte(.petit, 158, 158)
            carte(.moyen, 338, 158)
            carte(.grand, 338, 354)
        }.padding(20).background(Color.gray)
        let image = ImageRenderer(content: tout)
        image.scale = 2
        guard let cg = image.cgImage, let png = NSBitmapImageRep(cgImage: cg).representation(using: .png, properties: [:]) else { fatalError("image vide") }
        try png.write(to: URL(fileURLWithPath: CommandLine.arguments[2]))
    }
}

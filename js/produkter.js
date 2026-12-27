// PRODUKTER – här ändrar du pris och lagerstatus.
//   Ändra pris:     ändra siffran efter pris
//   Slut i lager:   skriv { namn: "", pris: 119, slut: true }
//   Visa rea:       skriv ordPris: 119, efter prov och sänk priset (förra priset visas överstruket)
// dag = bilden när lampan är släckt, kvall = bilden när den är tänd.
window.PRODUKTER = [
  { id: "honey-coil-karamell", namn: "Honey Coil", farg: "Brun karamell", prov: "#a8602f",
    varianter: [{ namn: "", pris: 119 }],
    dag: "bilder/honey-coil-karamell01.jpg", kvall: "bilder/honey-coil-karamell03.jpg",
    bilder: ["bilder/honey-coil-karamell04.jpg", "bilder/honey-coil-karamell02.jpg"] },
  { id: "honey-coil-kolsvart", namn: "Honey Coil", farg: "Kolsvart", prov: "#26262a",
    varianter: [{ namn: "", pris: 119 }],
    dag: "bilder/honey-coil01.jpg", kvall: "bilder/honey-coil03.jpg",
    bilder: ["bilder/honey-coil-kolsvart00.jpg", "bilder/honey-coil02.jpg"] },
  { id: "honey-coil-latte", namn: "Honey Coil", farg: "Latte brun", prov: "#b98d6c",
    varianter: [{ namn: "", pris: 119 }],
    dag: "bilder/honey-coil-latte01.jpg", kvall: "bilder/honey-coil-latte03.jpg",
    bilder: ["bilder/honey-coil-latte02.jpg"] },
  { id: "honey-coil-benvit", namn: "Honey Coil", farg: "Benvit", prov: "#d3bdb0",
    varianter: [{ namn: "", pris: 119 }],
    dag: "bilder/honey-coil-benvit01.jpg", kvall: "bilder/honey-coil-benvit03.jpg",
    bilder: ["bilder/honey-coil-benvit02.jpg"] },
  { id: "honey-coil-elfenbensvit", namn: "Honey Coil", farg: "Elfenbensvit", prov: "#ece4da",
    varianter: [{ namn: "", pris: 119 }],
    dag: "bilder/honey-coil-elfenbensvit02.jpg", kvall: "bilder/honey-coil-elfenbensvit01.jpg",
    bilder: ["bilder/honey-coil-elfenbensvit03.jpg", "bilder/honey-coil-elfenbensvit04.jpg"] }
];

// Adaptern som håller lampan på spotlighten. Kunden väljer till den på lampan.
//   Ta bort en storlek som är slut: ta bort den ur listan.
window.ADAPTER = { pris: 29, storlekar: ["20 mm", "25 mm", "30 mm"] };

// Snake Menia Premium — 326 species. Curated educational summaries; not a complete list of all ~3,900 snake species in the world.
// Structured fields: id/slug (stable), continents (from country→continent map, UN geoscheme), lastReviewed, verification ("editorial" = educational summary, not an official toxicity ranking; "verified" = passed claim-level verification 2026-12-01 against Reptile Database + Wikipedia + Wikidata P141 — evidence in data/verification.json; 109 of 326 verified).
// Image status: 324/326 have an image — 314 are photographs and 10 are historical scientific illustrations (mediaType: "illustration"). Flowerpot Snake (Indotyphlops pammeces) and Silver Boa (Chilabothrus argentum) have no verified image in any public source checked 2026-12-02 — they fall back to the in-site illustration.
// Image metadata: photographer/licence/source/licence-URL resolved 2026-12-02 (V8.0 §8) via Wikimedia Commons API and the iNaturalist taxa + observations APIs. Totals now: 314 images with a photographer, 324 with a licence, 324 with a source link, 324 with a licence URL. 103 restrictive (noncommercial / no-derivatives) iNaturalist photos were replaced in V8.0 with verified permissive photos of the same species; 2 noncommercial-only and 0 no-derivatives images remain (no verified permissive alternative found — see IMAGE_ATTRIBUTION.md). No all-rights-reserved image is displayed. See IMAGE_ATTRIBUTION.md. References are links only (Reptile Database, Wikipedia, IUCN).
const SNAKES = [
  {
    "id": "inland-taipan",
    "slug": "inland-taipan",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Inland Taipan",
    "scientific": "Oxyuranus microlepidotus",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Procoagulant",
      "Myotoxic"
    ],
    "note": "Extremely potent venom; may disrupt nerves, clotting and muscle tissue.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Australia",
    "habitat": "Arid floodplains and black-soil plains",
    "diet": "Small mammals, especially rodents",
    "behavior": "Mostly terrestrial; usually secretive.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Extremely potent venom; may disrupt nerves, clotting and muscle tissue.",
    "length": "1.8–2.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/fd/Oxyuranus_microlepidotus_IMG_5067_Inland_taipan.jpg",
    "imageCredit": "Wikimedia / Bjoertvedt (CC BY-SA 3.0)",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Bjoertvedt",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Oxyuranus_microlepidotus_IMG_5067_Inland_taipan.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Bjoertvedt (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Oxyuranus&species=microlepidotus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Oxyuranus_microlepidotus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Oxyuranus%20microlepidotus&searchType=species"
      }
    ],
    "altNames": [
      "Fierce Snake"
    ]
  },
  {
    "id": "coastal-taipan",
    "slug": "coastal-taipan",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Coastal Taipan",
    "scientific": "Oxyuranus scutellatus",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Procoagulant",
      "Myotoxic"
    ],
    "note": "Envenoming can cause paralysis and severe clotting disturbances.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Australia and southern New Guinea",
    "habitat": "Coastal woodland, open forest and grassland",
    "diet": "Small mammals and birds",
    "behavior": "Fast-moving terrestrial hunter.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Envenoming can cause paralysis and severe clotting disturbances.",
    "length": "2.0–2.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/cc/Oxyuranus_scutellatus_first_milked_specimen_MV_3.jpg",
    "imageCredit": "Wikimedia / Jane Melville (CC BY 4.0)",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "Jane Melville",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Oxyuranus_scutellatus_first_milked_specimen_MV_3.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Jane Melville (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Oxyuranus&species=scutellatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Oxyuranus_scutellatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Oxyuranus%20scutellatus&searchType=species"
      }
    ],
    "altNames": [
      "Common Taipan"
    ]
  },
  {
    "id": "eastern-brown-snake",
    "slug": "eastern-brown-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Eastern Brown Snake",
    "scientific": "Pseudonaja textilis",
    "rating": 5,
    "venom": [
      "Procoagulant",
      "Neurotoxic"
    ],
    "note": "Severe clotting disturbances and collapse can occur.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Australia and southern New Guinea",
    "habitat": "Grassland, woodland, farmland and open scrub",
    "diet": "Rodents, small mammals, reptiles and birds",
    "behavior": "Diurnal and mainly terrestrial.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Severe clotting disturbances and collapse can occur.",
    "length": "1.5–2.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/1e/Pseudonaja_textilis_-_Werrington_Sydney_2023_b.jpg",
    "imageCredit": "Wikimedia / Xyxyzyz (CC0)",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "Xyxyzyz",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Pseudonaja_textilis_-_Werrington_Sydney_2023_b.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Own work",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pseudonaja&species=textilis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pseudonaja_textilis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pseudonaja%20textilis&searchType=species"
      }
    ],
    "altNames": [
      "Common Brown Snake"
    ]
  },
  {
    "id": "black-mamba",
    "slug": "black-mamba",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Black Mamba",
    "scientific": "Dendroaspis polylepis",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Venom can cause rapidly progressive paralysis.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Sub-Saharan Africa",
    "habitat": "Savanna, woodland and rocky country",
    "diet": "Small mammals and birds",
    "behavior": "Fast, agile and mainly terrestrial or low-arboreal.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Venom can cause rapidly progressive paralysis.",
    "length": "2.0–3.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/fc/Dendroaspis_polylepis_%286%29.jpg",
    "imageCredit": "Wikimedia / TimVickers (Public domain)",
    "countries": [
      "Angola",
      "Botswana",
      "Cameroon",
      "DR Congo",
      "Ethiopia",
      "Ghana",
      "Kenya",
      "Mozambique",
      "Namibia",
      "Nigeria",
      "South Africa",
      "Tanzania",
      "Uganda",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "TimVickers",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Dendroaspis_polylepis_(6).jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Dendroaspis_polylepis_(6).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "TimVickers (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Dendroaspis&species=polylepis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Dendroaspis_polylepis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Dendroaspis%20polylepis&searchType=species"
      }
    ]
  },
  {
    "id": "king-cobra",
    "slug": "king-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "King Cobra",
    "scientific": "Ophiophagus hannah",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Can cause paralysis and local tissue injury; venom delivery can be substantial.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "South and Southeast Asia",
    "habitat": "Forest, bamboo thickets and wetlands",
    "diet": "Other snakes, including venomous species",
    "behavior": "Mostly terrestrial; capable climber and swimmer.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Can cause paralysis and local tissue injury; venom delivery can be substantial.",
    "length": "3.0–4.0 m",
    "activity": "Diurnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/00/Ophiophagus_hannah_%283%29.jpg",
    "imageCredit": "Wikimedia / User:TimVickers (Public domain)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "User:TimVickers",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Ophiophagus_hannah_(3).jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Ophiophagus_hannah_(3).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "User:TimVickers (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Ophiophagus&species=hannah"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Ophiophagus_hannah"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Ophiophagus%20hannah&searchType=species"
      }
    ],
    "altNames": [
      "Hamadryad"
    ],
    "bangla": "রাজগোখরা"
  },
  {
    "id": "indian-cobra",
    "slug": "indian-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Indian Cobra",
    "scientific": "Naja naja",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "May cause paralysis and damage near the bite.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Indian subcontinent",
    "habitat": "Fields, scrub, forest edges and settled landscapes",
    "diet": "Rodents, frogs, lizards and other small animals",
    "behavior": "Mostly terrestrial; often active at dusk or night.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "May cause paralysis and damage near the bite.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/bd/Naja-naja-kobra-kopf.jpg",
    "imageCredit": "Wikimedia / Holger Krisp (CC BY 3.0)",
    "countries": [
      "India"
    ],
    "imagePhotographer": "Holger Krisp",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja-naja-kobra-kopf.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Holger Krisp (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=naja"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_naja"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20naja&searchType=species"
      }
    ],
    "altNames": [
      "Spectacled Cobra"
    ],
    "bangla": "খরিস গোখরা"
  },
  {
    "id": "monocled-cobra",
    "slug": "monocled-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Monocled Cobra",
    "scientific": "Naja kaouthia",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Can produce severe paralysis and local tissue damage.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "South and Southeast Asia",
    "habitat": "Forests, plantations, grassland and wet places",
    "diet": "Rodents, frogs and other small vertebrates",
    "behavior": "Mostly terrestrial; may spread a hood when threatened.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Can produce severe paralysis and local tissue damage.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/6a/Elapidae_-_Naja_kaouthia.jpg",
    "imageCredit": "Wikimedia / Hectonichus (CC BY-SA 3.0)",
    "countries": [
      "Cambodia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Hectonichus",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Elapidae_-_Naja_kaouthia.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Own work",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=kaouthia"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_kaouthia"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20kaouthia&searchType=species"
      }
    ],
    "bangla": "পদ্ম গোখরা"
  },
  {
    "id": "philippine-cobra",
    "slug": "philippine-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Philippine Cobra",
    "scientific": "Naja philippinensis",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Neurotoxins can impair breathing.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Philippines",
    "habitat": "Lowland forest, fields and open habitats",
    "diet": "Rodents, frogs and other small vertebrates",
    "behavior": "Primarily terrestrial.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Neurotoxins can impair breathing.",
    "length": "1.0–1.6 m",
    "activity": "Nocturnal",
    "conservation": "Near Threatened",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/25/Naja_philippinensis.png",
    "imageCredit": "Wikimedia / Mario Lutz (CC BY-SA 3.0)",
    "countries": [
      "Philippines"
    ],
    "imagePhotographer": "Mario Lutz",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_philippinensis.png",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "http://calphotos.berkeley.edu/cgi/img_query?enlarge=0000+0000+0106+0929",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=philippinensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_philippinensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20philippinensis&searchType=species"
      }
    ]
  },
  {
    "id": "common-krait",
    "slug": "common-krait",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Common Krait",
    "scientific": "Bungarus caeruleus",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Can cause severe paralysis even when local symptoms are limited.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Indian subcontinent",
    "habitat": "Fields, scrub, villages and varied dry habitats",
    "diet": "Other snakes and small vertebrates",
    "behavior": "Often nocturnal; commonly shelters in cover.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Can cause severe paralysis even when local symptoms are limited.",
    "length": "0.9–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/92/Common_Krait_Bungarus_caeruleus_by_Dr._Raju_Kasambe_DSCN6488_%283%29_01.jpg",
    "imageCredit": "Wikimedia / Dr. Raju Kasambe (CC BY-SA 4.0)",
    "countries": [
      "India"
    ],
    "imagePhotographer": "Dr. Raju Kasambe",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Common_Krait_Bungarus_caeruleus_by_Dr._Raju_Kasambe_DSCN6488_(3)_01.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Own work",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bungarus&species=caeruleus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bungarus_caeruleus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bungarus%20caeruleus&searchType=species"
      }
    ],
    "altNames": [
      "Indian Krait"
    ],
    "bangla": "কালাচ"
  },
  {
    "id": "many-banded-krait",
    "slug": "many-banded-krait",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Many-banded Krait",
    "scientific": "Bungarus multicinctus",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Potent neurotoxins interfere with neuromuscular function.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "East and Southeast Asia",
    "habitat": "Wetlands, rice fields and lowland habitats",
    "diet": "Other snakes, fish, frogs and small animals",
    "behavior": "Mostly nocturnal and often associated with water.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Potent neurotoxins interfere with neuromuscular function.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/84/Bungarus_multicinctus.jpg",
    "imageCredit": "Wikimedia / Thomas Brown (CC BY 2.0)",
    "countries": [
      "Cambodia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Thomas Brown",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bungarus_multicinctus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Flickr: Many-banded Krait (Bungarus multicinctus)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bungarus&species=multicinctus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bungarus_multicinctus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bungarus%20multicinctus&searchType=species"
      }
    ],
    "altNames": [
      "Taiwanese Krait"
    ]
  },
  {
    "id": "banded-krait",
    "slug": "banded-krait",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Banded Krait",
    "scientific": "Bungarus fasciatus",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Envenoming can impair muscle function and breathing.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "South and Southeast Asia",
    "habitat": "Forest edges, farmland and moist lowlands",
    "diet": "Other snakes and small reptiles",
    "behavior": "Mostly nocturnal and generally secretive.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Envenoming can impair muscle function and breathing.",
    "length": "1.0–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/ea/Bungarus_fasciatus_ewart.jpg",
    "imageCredit": "Wikimedia / Joseph Ewart (Public domain)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Joseph Ewart",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Bungarus_fasciatus_ewart.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bungarus_fasciatus_ewart.jpg",
    "mediaType": "illustration",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Poisonous snakes of India, Joseph Ewart, London 1878",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bungarus&species=fasciatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bungarus_fasciatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bungarus%20fasciatus&searchType=species"
      }
    ],
    "bangla": "শঙ্খিনী"
  },
  {
    "id": "russells-viper",
    "slug": "russells-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Russell’s Viper",
    "scientific": "Daboia russelii",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Procoagulant"
    ],
    "note": "Can disrupt blood clotting and damage kidneys; effects vary.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "South Asia",
    "habitat": "Grassland, scrub, farmland and open woodland",
    "diet": "Rodents, small mammals, birds and lizards",
    "behavior": "Mostly terrestrial; often active at night.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Can disrupt blood clotting and damage kidneys; effects vary.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/74/Daboia_russelii_A_Chawla01.jpg",
    "imageCredit": "Wikimedia / AChawla (CC BY-SA 3.0)",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "AChawla",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Daboia_russelii_A_Chawla01.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Own work",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Daboia&species=russelii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Daboia_russelii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Daboia%20russelii&searchType=species"
      }
    ]
  },
  {
    "id": "saw-scaled-viper",
    "slug": "saw-scaled-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Saw-scaled Viper",
    "scientific": "Echis carinatus",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Procoagulant"
    ],
    "note": "May cause serious bleeding and clotting disorders.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "South Asia and parts of the Middle East",
    "habitat": "Dry scrub, rocky ground and semi-desert",
    "diet": "Rodents, lizards, frogs and arthropods",
    "behavior": "Terrestrial; known for a rasping defensive display.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "May cause serious bleeding and clotting disorders.",
    "length": "0.4–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/ff/Saw-scaled_Viper_%28Echis_carinatus%29_Photographed_By_Shantanu_Kuveskar.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Oman",
      "Pakistan",
      "Sri Lanka",
      "United Arab Emirates"
    ],
    "imagePhotographer": "Shantanu Kuveskar",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Saw-scaled_Viper_(Echis_carinatus)_Photographed_By_Shantanu_Kuveskar.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Shantanu Kuveskar (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Echis&species=carinatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Echis_carinatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Echis%20carinatus&searchType=species"
      }
    ]
  },
  {
    "id": "boomslang",
    "slug": "boomslang",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Boomslang",
    "scientific": "Dispholidus typus",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Procoagulant"
    ],
    "note": "Rear-fanged snake capable of severe delayed bleeding.",
    "family": "Colubridae",
    "category": "Rear-fanged colubrid",
    "region": "Sub-Saharan Africa",
    "habitat": "Savanna, woodland and shrubland",
    "diet": "Chameleons, lizards, frogs, birds and eggs",
    "behavior": "Arboreal and usually avoids people.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Rear-fanged snake capable of severe delayed bleeding.",
    "length": "1.0–1.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/25/Dispholidus_typus.jpg",
    "imageCredit": "Wikimedia / William Warby from London, England (CC BY 2.0)",
    "countries": [
      "Angola",
      "Botswana",
      "Cameroon",
      "DR Congo",
      "Ethiopia",
      "Ghana",
      "Kenya",
      "Mozambique",
      "Namibia",
      "Nigeria",
      "South Africa",
      "Tanzania",
      "Uganda",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "William Warby from London, England",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Dispholidus_typus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Boomslang Snake\n\nUploaded by berichard",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Dispholidus&species=typus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Dispholidus_typus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Dispholidus%20typus&searchType=species"
      }
    ]
  },
  {
    "id": "tiger-snake",
    "slug": "tiger-snake",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Tiger Snake",
    "scientific": "Notechis scutatus",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Procoagulant",
      "Myotoxic"
    ],
    "note": "May cause paralysis, clotting abnormalities and muscle injury.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southern Australia",
    "habitat": "Wetlands, grassland, coastal dunes and woodland",
    "diet": "Frogs, birds, lizards and small mammals",
    "behavior": "Mostly terrestrial; often near water.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "May cause paralysis, clotting abnormalities and muscle injury.",
    "length": "1.0–1.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/29/Tiger_snake_%28Notechis_scutatus%29_at_Lake_Walyungup%2C_May_2023_02.jpg",
    "imageCredit": "Wikimedia / Calistemon (CC BY-SA 4.0)",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Calistemon",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Tiger_snake_(Notechis_scutatus)_at_Lake_Walyungup,_May_2023_02.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Own work",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Notechis&species=scutatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Notechis_scutatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Notechis%20scutatus&searchType=species"
      }
    ]
  },
  {
    "id": "common-death-adder",
    "slug": "common-death-adder",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Common Death Adder",
    "scientific": "Acanthophis antarcticus",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Can cause severe neuromuscular paralysis.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Australia",
    "habitat": "Woodland, heath, grassland and scrub",
    "diet": "Lizards, frogs, birds and small mammals",
    "behavior": "Ambush predator that often remains still under cover.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Can cause severe neuromuscular paralysis.",
    "length": "0.4–0.7 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/df/Acanthophis_antarcticus_drawing.jpg",
    "imageCredit": "Wikimedia / R. Soedirman (Public domain)",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "R. Soedirman",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Acanthophis_antarcticus_drawing.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Acanthophis_antarcticus_drawing.jpg",
    "mediaType": "illustration",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Manage Covers De voornaamste giftslangen van Nederlandsch Oost-Indie ... met een verhandeling Over de verschijnselen en over de behandeling van giftigen slangenbeet door Dr. G.W. Kieweit de Jonge.",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Acanthophis&species=antarcticus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Acanthophis_antarcticus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Acanthophis%20antarcticus&searchType=species"
      }
    ]
  },
  {
    "id": "beaked-sea-snake",
    "slug": "beaked-sea-snake",
    "continents": [
      "Africa",
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Beaked Sea Snake",
    "scientific": "Hydrophis schistosus",
    "rating": 5,
    "venom": [
      "Myotoxic",
      "Neurotoxic"
    ],
    "note": "Can cause extensive muscle injury and neurological effects.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indian Ocean and western Pacific coastal waters",
    "habitat": "Shallow coastal water, estuaries and muddy seabeds",
    "diet": "Fish, especially eels and bottom-dwelling fish",
    "behavior": "Fully aquatic; comes to the surface to breathe.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Can cause extensive muscle injury and neurological effects.",
    "length": "0.8–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/52/ValakadynRooij.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Madagascar",
      "Papua New Guinea",
      "Philippines",
      "South Africa"
    ],
    "imagePhotographer": "Nelly de Rooij",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:ValakadynRooij.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:ValakadynRooij.jpg",
    "mediaType": "illustration",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Nelly de Rooij (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=schistosus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_schistosus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20schistosus&searchType=species"
      }
    ],
    "altNames": [
      "Hook-nosed Sea Snake"
    ]
  },
  {
    "id": "yellow-bellied-sea-snake",
    "slug": "yellow-bellied-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Yellow-bellied Sea Snake",
    "scientific": "Hydrophis platurus",
    "rating": 5,
    "venom": [
      "Myotoxic",
      "Neurotoxic"
    ],
    "note": "Venom can affect muscle and nerve function.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Tropical Indian and Pacific Oceans",
    "habitat": "Open tropical ocean, often at the surface",
    "diet": "Small fish and fish eggs",
    "behavior": "Pelagic sea snake; spends its life at sea.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Venom can affect muscle and nerve function.",
    "length": "0.7–1.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/ee/Dead_yellow-bellied_sea_snake_%28Hydrophis_platurus%29_washed_up_at_Shoalwater_Bay%2C_Western_Australia%2C_June_2023_03.jpg",
    "imageCredit": "Wikimedia / Calistemon (CC BY-SA 4.0)",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Papua New Guinea",
      "Philippines"
    ],
    "imagePhotographer": "Calistemon",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Dead_yellow-bellied_sea_snake_(Hydrophis_platurus)_washed_up_at_Shoalwater_Bay,_Western_Australia,_June_2023_03.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Calistemon (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=platurus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_platurus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20platurus&searchType=species"
      }
    ],
    "altNames": [
      "Pelagic Sea Snake"
    ]
  },
  {
    "id": "eastern-coral-snake",
    "slug": "eastern-coral-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Eastern Coral Snake",
    "scientific": "Micrurus fulvius",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Bites may lead to delayed neuromuscular paralysis.",
    "family": "Elapidae",
    "category": "Coral snake",
    "region": "Southeastern United States",
    "habitat": "Pine flatwoods, scrub, woodland and sandy habitats",
    "diet": "Other snakes, lizards and small reptiles",
    "behavior": "Secretive; spends much time under leaf litter or underground.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Bites may lead to delayed neuromuscular paralysis.",
    "length": "0.5–0.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/3c/Coral_009.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "Norman.benton",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Coral_009.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Norman.benton (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Micrurus&species=fulvius"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Micrurus_fulvius"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Micrurus%20fulvius&searchType=species"
      }
    ]
  },
  {
    "id": "cape-cobra",
    "slug": "cape-cobra",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Cape Cobra",
    "scientific": "Naja nivea",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Envenoming can cause severe paralysis.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southern Africa",
    "habitat": "Dry savanna, scrub and semi-desert",
    "diet": "Rodents, birds, lizards and other snakes",
    "behavior": "Mostly terrestrial; may shelter in burrows.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Envenoming can cause severe paralysis.",
    "length": "1.2–1.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2f/Naja_nivea_-_Vivarium_de_Meyrin.JPG",
    "imageCredit": "Wikimedia / Eveha (CC BY-SA 3.0)",
    "countries": [
      "Angola",
      "Botswana",
      "Namibia",
      "South Africa"
    ],
    "imagePhotographer": "Eveha",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_nivea_-_Vivarium_de_Meyrin.JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Eveha (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=nivea"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_nivea"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20nivea&searchType=species"
      }
    ],
    "altNames": [
      "Yellow Cobra"
    ]
  },
  {
    "id": "forest-cobra",
    "slug": "forest-cobra",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Forest Cobra",
    "scientific": "Naja melanoleuca",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "A potentially life-threatening neurotoxic bite.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Central and western Africa",
    "habitat": "Rainforest, woodland and forest edges",
    "diet": "Rodents, birds, frogs and other snakes",
    "behavior": "A capable climber; mostly active by day or at dusk.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "A potentially life-threatening neurotoxic bite.",
    "length": "1.5–2.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/35/Naja_melanoleuca_187777741.jpg",
    "imageCredit": "Wikimedia / Marius Burger (CC0)",
    "countries": [
      "Cameroon",
      "Ghana",
      "Kenya",
      "Nigeria",
      "South Africa",
      "Tanzania"
    ],
    "imagePhotographer": "Marius Burger",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_melanoleuca_187777741.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Marius Burger (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=melanoleuca"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_melanoleuca"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20melanoleuca&searchType=species"
      }
    ]
  },
  {
    "id": "eastern-green-mamba",
    "slug": "eastern-green-mamba",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Eastern Green Mamba",
    "scientific": "Dendroaspis angusticeps",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Venom can interfere with nerve signaling.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "East African coast",
    "habitat": "Coastal forest, thicket and woodland",
    "diet": "Birds, eggs, bats and small mammals",
    "behavior": "Highly arboreal and agile.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Venom can interfere with nerve signaling.",
    "length": "1.5–2.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/6f/Eastern_green_mamba_%28Dendroaspis_angusticeps%29%2C_Kenya.jpg",
    "imageCredit": "Wikimedia / Hobbyfotowiki (CC0)",
    "countries": [
      "Cameroon",
      "Ghana",
      "Kenya",
      "Nigeria",
      "South Africa",
      "Tanzania"
    ],
    "imagePhotographer": "Hobbyfotowiki",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Eastern_green_mamba_(Dendroaspis_angusticeps),_Kenya.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Hobbyfotowiki (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Dendroaspis&species=angusticeps"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Dendroaspis_angusticeps"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Dendroaspis%20angusticeps&searchType=species"
      }
    ]
  },
  {
    "id": "gaboon-viper",
    "slug": "gaboon-viper",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Gaboon Viper",
    "scientific": "Bitis gabonica",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Can cause extensive swelling, bleeding and tissue injury.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Central and western Africa",
    "habitat": "Rainforest floor and moist woodland",
    "diet": "Small mammals and ground-dwelling birds",
    "behavior": "Terrestrial ambush hunter with excellent camouflage.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Can cause extensive swelling, bleeding and tissue injury.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c7/Gabunviper_Bitis_gabonica.jpg",
    "imageCredit": "Wikimedia / Holger Krisp (CC BY 3.0)",
    "countries": [
      "Cameroon",
      "Ghana",
      "Kenya",
      "Nigeria",
      "South Africa",
      "Tanzania"
    ],
    "imagePhotographer": "Holger Krisp",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Gabunviper_Bitis_gabonica.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Holger Krisp (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bitis&species=gabonica"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bitis_gabonica"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bitis%20gabonica&searchType=species"
      }
    ],
    "altNames": [
      "Gaboon Adder"
    ]
  },
  {
    "id": "puff-adder",
    "slug": "puff-adder",
    "continents": [
      "Africa",
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Puff Adder",
    "scientific": "Bitis arietans",
    "rating": 5,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Venom can produce extensive local injury and systemic effects.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Sub-Saharan Africa and parts of the Arabian Peninsula",
    "habitat": "Savanna, grassland, scrub and open woodland",
    "diet": "Rodents, birds, amphibians and lizards",
    "behavior": "Terrestrial ambush predator; often nocturnal.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Venom can produce extensive local injury and systemic effects.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/768856816/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Angola",
      "Botswana",
      "Cameroon",
      "DR Congo",
      "Ethiopia",
      "Ghana",
      "Kenya",
      "Mozambique",
      "Namibia",
      "Nigeria",
      "Oman",
      "Saudi Arabia",
      "South Africa",
      "Tanzania",
      "Uganda",
      "United Arab Emirates",
      "Yemen",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "abumadsen",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://www.inaturalist.org/photos/768856816",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "abumadsen (CC0) — via iNaturalist",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bitis&species=arietans"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bitis_arietans"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bitis%20arietans&searchType=species"
      }
    ],
    "altNames": [
      "Common Puff Adder"
    ]
  },
  {
    "id": "eastern-diamondback-rattlesnake",
    "slug": "eastern-diamondback-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Eastern Diamondback Rattlesnake",
    "scientific": "Crotalus adamanteus",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "May cause severe tissue damage and clotting abnormalities.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southeastern United States",
    "habitat": "Pine flatwoods, scrub, coastal forest and marsh edges",
    "diet": "Rabbits, rodents and birds",
    "behavior": "Terrestrial ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "May cause severe tissue damage and clotting abnormalities.",
    "length": "1.2–1.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/46/Crotalus_adamanteus_%285%29.jpg",
    "imageCredit": "Wikimedia / TimVickers (Public domain)",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "TimVickers",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Crotalus_adamanteus_(5).jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_adamanteus_(5).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "TimVickers (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=adamanteus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_adamanteus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20adamanteus&searchType=species"
      }
    ]
  },
  {
    "id": "mojave-rattlesnake",
    "slug": "mojave-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Mojave Rattlesnake",
    "scientific": "Crotalus scutulatus",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Hemotoxic"
    ],
    "note": "Venom composition varies; some populations have strong neurotoxicity.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southwestern United States and northern Mexico",
    "habitat": "Desert, scrub, rocky slopes and grassland",
    "diet": "Rodents, lizards and small mammals",
    "behavior": "Mostly nocturnal in hot weather.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Venom composition varies; some populations have strong neurotoxicity.",
    "length": "0.6–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/e2/Crotalus_scutulatus_02.JPG",
    "imageCredit": "Wikimedia",
    "countries": [
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Lvthn13 at English Wikipedia (Original text: Self-Created)",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Crotalus_scutulatus_02.JPG",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_scutulatus_02.JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Lvthn13 at English Wikipedia (Original text: Self-Created) (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=scutulatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_scutulatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20scutulatus&searchType=species"
      }
    ],
    "altNames": [
      "Mojave Green Rattlesnake"
    ]
  },
  {
    "id": "fer-de-lance",
    "slug": "fer-de-lance",
    "continents": [
      "North America",
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Fer-de-lance",
    "scientific": "Bothrops asper",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "May produce severe bleeding and local tissue damage.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Central America and northwestern South America",
    "habitat": "Tropical rainforest, plantations and forest edges",
    "diet": "Rodents, frogs, lizards and other small vertebrates",
    "behavior": "Terrestrial ambush predator; often active at night.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "May produce severe bleeding and local tissue damage.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/f3/Bothrops_asper_170971120.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Belize",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Costa Rica",
      "Ecuador",
      "French Guiana",
      "Guatemala",
      "Guyana",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "thibaudaronson",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bothrops_asper_170971120.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "thibaudaronson (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothrops&species=asper"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothrops_asper"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothrops%20asper&searchType=species"
      }
    ],
    "altNames": [
      "Terciopelo"
    ]
  },
  {
    "id": "south-american-bushmaster",
    "slug": "south-american-bushmaster",
    "continents": [
      "North America",
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "South American Bushmaster",
    "scientific": "Lachesis muta",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Can cause clotting disorders and severe systemic illness.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Central America and northern South America",
    "habitat": "Humid tropical rainforest",
    "diet": "Rodents and other small mammals",
    "behavior": "Large terrestrial ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Can cause clotting disorders and severe systemic illness.",
    "length": "2.0–3.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/5e/Lachesis_muta_muta.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Belize",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Costa Rica",
      "Ecuador",
      "French Guiana",
      "Guatemala",
      "Guyana",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Christopher Murray",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Lachesis_muta_muta.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Lachesis_muta_muta.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Christopher Murray (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Lachesis&species=muta"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Lachesis_muta"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Lachesis%20muta&searchType=species"
      }
    ]
  },
  {
    "id": "western-diamondback-rattlesnake",
    "slug": "western-diamondback-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Western Diamondback Rattlesnake",
    "scientific": "Crotalus atrox",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "A medically significant bite with bleeding and local injury.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southwestern United States and northern Mexico",
    "habitat": "Desert, scrub, grassland and rocky terrain",
    "diet": "Rodents, rabbits, birds and lizards",
    "behavior": "Terrestrial; often active at dusk or night.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "A medically significant bite with bleeding and local injury.",
    "length": "1.0–1.5 m",
    "activity": "Crepuscular",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d7/Crotalus_atrox_USFWS.jpg",
    "imageCredit": "Wikimedia / Gary Stolz (original) (Public domain)",
    "countries": [
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Gary Stolz (original)",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Crotalus_atrox_USFWS.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_atrox_USFWS.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Gary Stolz (original) (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=atrox"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_atrox"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20atrox&searchType=species"
      }
    ]
  },
  {
    "id": "egyptian-cobra",
    "slug": "egyptian-cobra",
    "continents": [
      "Africa",
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Egyptian Cobra",
    "scientific": "Naja haje",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Can cause life-threatening neurological effects.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "North Africa and parts of the Middle East",
    "habitat": "Savanna, scrub, rocky areas and cultivated land",
    "diet": "Rodents, birds, amphibians and reptiles",
    "behavior": "Mostly terrestrial and often nocturnal.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Can cause life-threatening neurological effects.",
    "length": "1.5–2.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/3d/Egyptian_cobra_%28Naja_haje%29_at_Jacksonville_Zoo.jpg",
    "imageCredit": "Wikimedia / Moe Epsilon (CC BY-SA 3.0)",
    "countries": [
      "Algeria",
      "Egypt",
      "Israel",
      "Jordan",
      "Libya",
      "Morocco",
      "Oman",
      "Saudi Arabia",
      "Tunisia",
      "United Arab Emirates",
      "Yemen"
    ],
    "imagePhotographer": "Moe Epsilon",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Egyptian_cobra_(Naja_haje)_at_Jacksonville_Zoo.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Moe Epsilon (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=haje"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_haje"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20haje&searchType=species"
      }
    ],
    "altNames": [
      "Egyptian Asp"
    ]
  },
  {
    "id": "mozambique-spitting-cobra",
    "slug": "mozambique-spitting-cobra",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Mozambique Spitting Cobra",
    "scientific": "Naja mossambica",
    "rating": 4,
    "venom": [
      "Cytotoxic",
      "Neurotoxic"
    ],
    "note": "Local tissue injury is prominent; venom in eyes can cause serious injury.",
    "family": "Elapidae",
    "category": "Spitting cobra",
    "region": "Eastern and southern Africa",
    "habitat": "Savanna, woodland, scrub and settlements",
    "diet": "Toads, frogs, rodents and other small animals",
    "behavior": "Mostly nocturnal; can project venom defensively.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Local tissue injury is prominent; venom in eyes can cause serious injury.",
    "length": "0.9–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/dc/Naja_mossambica_21837868.jpg",
    "imageCredit": "Wikimedia / Simon Tonge (CC0)",
    "countries": [
      "Angola",
      "Botswana",
      "Mozambique",
      "Namibia",
      "South Africa",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "Simon Tonge",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_mossambica_21837868.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Simon Tonge (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=mossambica"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_mossambica"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20mossambica&searchType=species"
      }
    ]
  },
  {
    "id": "black-necked-spitting-cobra",
    "slug": "black-necked-spitting-cobra",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Black-necked Spitting Cobra",
    "scientific": "Naja nigricollis",
    "rating": 4,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Venom can cause tissue damage and serious eye injury.",
    "family": "Elapidae",
    "category": "Spitting cobra",
    "region": "Sub-Saharan Africa",
    "habitat": "Savanna, woodland, scrub and farmland",
    "diet": "Toads, frogs, rodents and other small animals",
    "behavior": "Often nocturnal; can spit venom defensively.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Venom can cause tissue damage and serious eye injury.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a7/Naja_nigricollis_112273141.jpg",
    "imageCredit": "Wikimedia / Marius Burger (CC0)",
    "countries": [
      "Angola",
      "Botswana",
      "Cameroon",
      "DR Congo",
      "Ethiopia",
      "Ghana",
      "Kenya",
      "Mozambique",
      "Namibia",
      "Nigeria",
      "South Africa",
      "Tanzania",
      "Uganda",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "Marius Burger",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_nigricollis_112273141.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Marius Burger (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=nigricollis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_nigricollis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20nigricollis&searchType=species"
      }
    ]
  },
  {
    "id": "malayan-pit-viper",
    "slug": "malayan-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Malayan Pit Viper",
    "scientific": "Calloselasma rhodostoma",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Can cause bleeding disorders and local tissue injury.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southeast Asia",
    "habitat": "Lowland forest, plantations and leaf-litter habitats",
    "diet": "Rodents, frogs and small reptiles",
    "behavior": "Terrestrial ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Can cause bleeding disorders and local tissue injury.",
    "length": "0.6–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/ff/Calloselasma_rhodostoma.jpg",
    "imageCredit": "Wikimedia / R. Soedirman (Public domain)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "R. Soedirman",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Calloselasma_rhodostoma.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Calloselasma_rhodostoma.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "R. Soedirman (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Calloselasma&species=rhodostoma"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Calloselasma_rhodostoma"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Calloselasma%20rhodostoma&searchType=species"
      }
    ]
  },
  {
    "id": "white-lipped-pit-viper",
    "slug": "white-lipped-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "White-lipped Pit Viper",
    "scientific": "Trimeresurus albolabris",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Bites can cause swelling and clotting abnormalities.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "South and Southeast Asia",
    "habitat": "Forest, bamboo, plantations and shrubland",
    "diet": "Frogs, lizards, birds and small mammals",
    "behavior": "Arboreal or shrub-dwelling; often active at night.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Bites can cause swelling and clotting abnormalities.",
    "length": "0.6–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/1d/Trimeresurus_albolabris_male.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "W.A. Djatmiko",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Trimeresurus_albolabris_male.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "W.A. Djatmiko (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Trimeresurus&species=albolabris"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Trimeresurus_albolabris"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Trimeresurus%20albolabris&searchType=species"
      }
    ]
  },
  {
    "id": "hump-nosed-pit-viper",
    "slug": "hump-nosed-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Hump-nosed Pit Viper",
    "scientific": "Hypnale hypnale",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Severe local injury or kidney complications may occur.",
    "family": "Viperidae",
    "category": "Hump-nosed pit viper",
    "region": "Southwestern India and Sri Lanka",
    "habitat": "Forest floor, plantations and leaf litter",
    "diet": "Frogs, lizards and small rodents",
    "behavior": "Small terrestrial ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Severe local injury or kidney complications may occur.",
    "length": "0.3–0.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a5/Babysnake800pix.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "India",
      "Sri Lanka"
    ],
    "imagePhotographer": "Vssekm at en.wikipedia",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Babysnake800pix.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Babysnake800pix.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Vssekm at en.wikipedia (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hypnale&species=hypnale"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hypnale_hypnale"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hypnale%20hypnale&searchType=species"
      }
    ]
  },
  {
    "id": "cottonmouth",
    "slug": "cottonmouth",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Cottonmouth",
    "scientific": "Agkistrodon piscivorus",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Can cause pain, swelling and tissue injury.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southeastern United States",
    "habitat": "Swamps, marshes, ponds and stream edges",
    "diet": "Fish, frogs, snakes, rodents and other small animals",
    "behavior": "Semi-aquatic; swims readily.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Can cause pain, swelling and tissue injury.",
    "length": "0.6–1.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/fe/Agkistrodon_piscivorus_piscivorus_CDC.png",
    "imageCredit": "Wikimedia",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "CDC/ Edward J. Wozniak D.V.M., Ph.D., John Willson at the University of Georgia, at the Savannah River Ecology Laboratory (SREL)",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Agkistrodon_piscivorus_piscivorus_CDC.png",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Agkistrodon_piscivorus_piscivorus_CDC.png",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "CDC/ Edward J. Wozniak D.V.M., Ph.D., John Willson at the University of Georgia, at the Savannah River Ecology Laboratory (SREL) (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Agkistrodon&species=piscivorus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Agkistrodon_piscivorus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Agkistrodon%20piscivorus&searchType=species"
      }
    ],
    "altNames": [
      "Water Moccasin"
    ]
  },
  {
    "id": "eastern-copperhead",
    "slug": "eastern-copperhead",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Eastern Copperhead",
    "scientific": "Agkistrodon contortrix",
    "rating": 3,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Bites commonly cause pain and swelling; serious cases are possible.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Eastern and central United States",
    "habitat": "Woodland, rocky hillsides, fields and wetlands",
    "diet": "Mice, small birds, frogs, lizards and insects",
    "behavior": "Terrestrial ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Bites commonly cause pain and swelling; serious cases are possible.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/40/Agkistrodon-contortrix-kupferkopf.jpg",
    "imageCredit": "Wikimedia / Holger Krisp (CC BY 3.0)",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "Holger Krisp",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Agkistrodon-contortrix-kupferkopf.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Holger Krisp (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Agkistrodon&species=contortrix"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Agkistrodon_contortrix"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Agkistrodon%20contortrix&searchType=species"
      }
    ],
    "altNames": [
      "Southern Copperhead"
    ]
  },
  {
    "id": "common-european-adder",
    "slug": "common-european-adder",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Common European Adder",
    "scientific": "Vipera berus",
    "rating": 3,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Envenoming ranges from local symptoms to serious systemic illness.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Europe and northern Asia",
    "habitat": "Heathland, meadow, woodland edge and moor",
    "diet": "Small mammals, lizards and amphibians",
    "behavior": "Often basks by day; hibernates in cold climates.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Envenoming ranges from local symptoms to serious systemic illness.",
    "length": "0.5–0.7 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/ce/Adder_-_vipera_berus_3.jpg",
    "imageCredit": "Wikimedia / Bouke ten Cate (CC BY 4.0)",
    "countries": [
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Portugal",
      "Spain",
      "United Kingdom"
    ],
    "imagePhotographer": "Bouke ten Cate",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Adder_-_vipera_berus_3.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Bouke ten Cate (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Vipera&species=berus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Vipera_berus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Vipera%20berus&searchType=species"
      }
    ],
    "altNames": [
      "European Adder"
    ]
  },
  {
    "id": "red-bellied-black-snake",
    "slug": "red-bellied-black-snake",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Red-bellied Black Snake",
    "scientific": "Pseudechis porphyriacus",
    "rating": 3,
    "venom": [
      "Myotoxic",
      "Anticoagulant"
    ],
    "note": "Can produce muscle injury and local or systemic symptoms.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Eastern Australia",
    "habitat": "Wetlands, streams, swamps and forest edges",
    "diet": "Frogs, fish, reptiles, birds and small mammals",
    "behavior": "Often found near water; swims well.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Can produce muscle injury and local or systemic symptoms.",
    "length": "1.5–2.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b6/Pseudechis_porphyriacus_%28Sowerby%29.jpg",
    "imageCredit": "Wikimedia / James Sowerby (Public domain)",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "James Sowerby",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Pseudechis_porphyriacus_(Sowerby).jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Pseudechis_porphyriacus_(Sowerby).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "James Sowerby (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pseudechis&species=porphyriacus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pseudechis_porphyriacus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pseudechis%20porphyriacus&searchType=species"
      }
    ]
  },
  {
    "id": "horned-viper",
    "slug": "horned-viper",
    "continents": [
      "Africa",
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Horned Viper",
    "scientific": "Cerastes cerastes",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Can cause swelling, bleeding and tissue damage.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "North Africa and the Middle East",
    "habitat": "Sandy desert and semi-desert",
    "diet": "Rodents, lizards and small birds",
    "behavior": "Nocturnal ambush hunter; can partially bury itself in sand.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Can cause swelling, bleeding and tissue damage.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c9/Hornviper_Cerastes_cerastes.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Algeria",
      "Egypt",
      "Israel",
      "Jordan",
      "Libya",
      "Morocco",
      "Oman",
      "Saudi Arabia",
      "Tunisia",
      "United Arab Emirates",
      "Yemen"
    ],
    "imagePhotographer": "Holger Krisp",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Hornviper_Cerastes_cerastes.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Holger Krisp (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Cerastes&species=cerastes"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Cerastes_cerastes"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Cerastes%20cerastes&searchType=species"
      }
    ],
    "altNames": [
      "Desert Horned Viper"
    ]
  },
  {
    "id": "timber-rattlesnake",
    "slug": "timber-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Timber Rattlesnake",
    "scientific": "Crotalus horridus",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic",
      "Neurotoxic"
    ],
    "note": "Venom composition differs among populations.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Eastern United States",
    "habitat": "Deciduous forest, rocky hills and woodland",
    "diet": "Rodents, squirrels and small birds",
    "behavior": "Terrestrial; may use communal winter dens.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Venom composition differs among populations.",
    "length": "0.9–1.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/38/Crotalus_horridus_155851111.jpg",
    "imageCredit": "Wikimedia / evangrimes (CC BY 4.0)",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "evangrimes",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_horridus_155851111.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "evangrimes (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=horridus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_horridus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20horridus&searchType=species"
      }
    ]
  },
  {
    "id": "mangrove-snake",
    "slug": "mangrove-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Mangrove Snake",
    "scientific": "Boiga dendrophila",
    "rating": 2,
    "venom": [
      "Neurotoxic components"
    ],
    "note": "Rear-fanged venomous snake; human bites may cause local symptoms.",
    "family": "Colubridae",
    "category": "Rear-fanged colubrid",
    "region": "Southeast Asia",
    "habitat": "Mangroves, lowland rainforest and wet woodland",
    "diet": "Birds, eggs, frogs and lizards",
    "behavior": "Nocturnal and strongly arboreal.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Rear-fanged venomous snake; human bites may cause local symptoms.",
    "length": "1.8–2.4 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/9e/Mangrovennachtbaumnatter_%28Boiga_dendrophila%29.JPG",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Cymothoa exigua",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Mangrovennachtbaumnatter_(Boiga_dendrophila).JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Cymothoa exigua (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Boiga&species=dendrophila"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Boiga_dendrophila"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Boiga%20dendrophila&searchType=species"
      }
    ]
  },
  {
    "id": "paradise-flying-snake",
    "slug": "paradise-flying-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Paradise Flying Snake",
    "scientific": "Chrysopelea paradisi",
    "rating": 1,
    "venom": [
      "Venom; effects not well characterized in humans"
    ],
    "note": "Rear-fanged snake; serious human envenoming is not typical.",
    "family": "Colubridae",
    "category": "Rear-fanged colubrid",
    "region": "South and Southeast Asia",
    "habitat": "Forest canopy and wooded gardens",
    "diet": "Lizards, frogs, bats and small birds",
    "behavior": "Arboreal; can glide between trees.",
    "status": "Mildly venomous",
    "ratingLabel": "Low reported human effect",
    "profile": "Rear-fanged snake; serious human envenoming is not typical.",
    "length": "0.9–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a4/Chrysopelea_paradisi_%286032067972%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Alan Couch from Australia",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Chrysopelea_paradisi_(6032067972).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Alan Couch from Australia (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Chrysopelea&species=paradisi"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Chrysopelea_paradisi"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Chrysopelea%20paradisi&searchType=species"
      }
    ]
  },
  {
    "id": "brown-tree-snake",
    "slug": "brown-tree-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Brown Tree Snake",
    "scientific": "Boiga irregularis",
    "rating": 2,
    "venom": [
      "Neurotoxic components"
    ],
    "note": "Human symptoms can occur, particularly in young children.",
    "family": "Colubridae",
    "category": "Rear-fanged colubrid",
    "region": "Australia, New Guinea and nearby Pacific islands",
    "habitat": "Forest, woodland, plantations and human structures",
    "diet": "Birds, eggs, lizards, frogs and small mammals",
    "behavior": "Nocturnal and arboreal.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Human symptoms can occur, particularly in young children.",
    "length": "1.2–2.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/768419927/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia",
      "Indonesia",
      "Japan",
      "Papua New Guinea",
      "Philippines"
    ],
    "imagePhotographer": "gregtasney",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/768419927",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "(c) gregtasney, some rights reserved (CC BY-SA)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Boiga&species=irregularis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Boiga_irregularis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Boiga%20irregularis&searchType=species"
      }
    ]
  },
  {
    "id": "western-hognose-snake",
    "slug": "western-hognose-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Western Hognose Snake",
    "scientific": "Heterodon nasicus",
    "rating": 1,
    "venom": [
      "Venomous oral secretion"
    ],
    "note": "May cause local swelling; severe reactions are possible.",
    "family": "Colubridae",
    "category": "Rear-fanged colubrid",
    "region": "Central North America",
    "habitat": "Prairie, grassland, sandy soil and open woodland",
    "diet": "Toads, frogs, lizards and small rodents",
    "behavior": "Diurnal; may flatten its neck and bluff when threatened.",
    "status": "Mildly venomous",
    "ratingLabel": "Low reported human effect",
    "profile": "May cause local swelling; severe reactions are possible.",
    "length": "0.4–0.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/747318020/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Canada",
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "aiva",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/747318020",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) aiva, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Heterodon&species=nasicus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Heterodon_nasicus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Heterodon%20nasicus&searchType=species"
      }
    ]
  },
  {
    "id": "false-water-cobra",
    "slug": "false-water-cobra",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "False Water Cobra",
    "scientific": "Hydrodynastes gigas",
    "rating": 2,
    "venom": [
      "Venom; effects not well characterized in humans"
    ],
    "note": "Rear-fanged snake with possible painful swelling after a bite.",
    "family": "Colubridae",
    "category": "Rear-fanged colubrid",
    "region": "South America",
    "habitat": "Wetlands, marshes, river edges and flooded grassland",
    "diet": "Fish, amphibians, rodents and other small vertebrates",
    "behavior": "Semi-aquatic and active by day.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Rear-fanged snake with possible painful swelling after a bite.",
    "length": "2.0–2.7 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/cf/Hydrodynastes_gigas%2C_male.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "J. Polák",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Hydrodynastes_gigas,_male.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "J. Polák (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrodynastes&species=gigas"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrodynastes_gigas"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrodynastes%20gigas&searchType=species"
      }
    ]
  },
  {
    "id": "ball-python",
    "slug": "ball-python",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Ball Python",
    "scientific": "Python regius",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "West and central Africa",
    "habitat": "Savanna, grassland, open woodland and burrows",
    "diet": "Small mammals and birds",
    "behavior": "Mostly nocturnal; often shelters in burrows.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous constrictor.",
    "length": "0.9–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Near Threatened",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b6/Python_regius--_the_Royal_Python_%2821376489304%29.jpg",
    "imageCredit": "Wikimedia / Dick Culbert from Gibsons, B.C., Canada (CC BY 2.0)",
    "countries": [
      "Angola",
      "Cameroon",
      "DR Congo"
    ],
    "imagePhotographer": "Dick Culbert from Gibsons, B.C., Canada",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Python_regius--_the_Royal_Python_(21376489304).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Python regius-- the Royal Python",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Python&species=regius"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Python_regius"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Python%20regius&searchType=species"
      }
    ],
    "altNames": [
      "Royal Python"
    ]
  },
  {
    "id": "burmese-python",
    "slug": "burmese-python",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Burmese Python",
    "scientific": "Python bivittatus",
    "rating": 0,
    "venom": [],
    "note": "A large constrictor; physical injury is possible.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "South and Southeast Asia",
    "habitat": "Grassland, forest, marshes and wetlands",
    "diet": "Mammals and birds",
    "behavior": "Large semi-aquatic-capable constrictor.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A large constrictor; physical injury is possible.",
    "length": "3.0–5.0 m",
    "activity": "Nocturnal",
    "conservation": "Vulnerable",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/717860557/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "observe-syz",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://www.inaturalist.org/photos/717860557",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "observe-syz (CC0) — via iNaturalist",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Python&species=bivittatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Python_bivittatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Python%20bivittatus&searchType=species"
      }
    ],
    "bangla": "বার্মিজ অজগর"
  },
  {
    "id": "reticulated-python",
    "slug": "reticulated-python",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Reticulated Python",
    "scientific": "Malayopython reticulatus",
    "rating": 0,
    "venom": [],
    "note": "A very large non-venomous constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "South and Southeast Asia",
    "habitat": "Rainforest, woodland, mangroves and wetlands",
    "diet": "Mammals and birds",
    "behavior": "Large, adaptable constrictor; swims well.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A very large non-venomous constrictor.",
    "length": "3.0–6.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/9c/Malayopython_reticulatus.jpg",
    "imageCredit": "Wikimedia / Rina.saa (CC BY-SA 4.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Rina.saa",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Malayopython_reticulatus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Own work",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Malayopython&species=reticulatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Malayopython_reticulatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Malayopython%20reticulatus&searchType=species"
      }
    ],
    "bangla": "জালি অজগর"
  },
  {
    "id": "indian-python",
    "slug": "indian-python",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Indian Python",
    "scientific": "Python molurus",
    "rating": 0,
    "venom": [],
    "note": "A heavy-bodied constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "South Asia",
    "habitat": "Forest, grassland, scrub and wetlands",
    "diet": "Mammals and birds",
    "behavior": "Large terrestrial or semi-aquatic constrictor.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A heavy-bodied constrictor.",
    "length": "2.5–4.0 m",
    "activity": "Nocturnal",
    "conservation": "Near Threatened",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/768197914/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "nicksonr36067",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://www.inaturalist.org/photos/768197914",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "nicksonr36067 (CC0) — via iNaturalist",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Python&species=molurus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Python_molurus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Python%20molurus&searchType=species"
      }
    ],
    "altNames": [
      "Indian Rock Python"
    ],
    "bangla": "অজগর"
  },
  {
    "id": "african-rock-python",
    "slug": "african-rock-python",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "African Rock Python",
    "scientific": "Python sebae",
    "rating": 0,
    "venom": [],
    "note": "A large and powerful constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Sub-Saharan Africa",
    "habitat": "Savanna, grassland, forest edges and wetlands",
    "diet": "Mammals and birds",
    "behavior": "Large constrictor; often near water.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A large and powerful constrictor.",
    "length": "3.0–5.0 m",
    "activity": "Nocturnal",
    "conservation": "Near Threatened",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/766228965/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Angola",
      "Botswana",
      "Cameroon",
      "DR Congo",
      "Ethiopia",
      "Ghana",
      "Kenya",
      "Mozambique",
      "Namibia",
      "Nigeria",
      "South Africa",
      "Tanzania",
      "Uganda",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "nathan_vancooten",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/766228965",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) nathan_vancooten, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Python&species=sebae"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Python_sebae"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Python%20sebae&searchType=species"
      }
    ]
  },
  {
    "id": "green-tree-python",
    "slug": "green-tree-python",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Green Tree Python",
    "scientific": "Morelia viridis",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous tree-dwelling constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "New Guinea and northern Australia",
    "habitat": "Tropical rainforest and wooded areas",
    "diet": "Small mammals, birds and reptiles",
    "behavior": "Arboreal; rests coiled on branches.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous tree-dwelling constrictor.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/725194064/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "george_vaughan",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://www.inaturalist.org/photos/725194064",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "george_vaughan (CC0) — via iNaturalist",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Morelia&species=viridis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Morelia_viridis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Morelia%20viridis&searchType=species"
      }
    ],
    "altNames": [
      "Chondro Python"
    ]
  },
  {
    "id": "carpet-python",
    "slug": "carpet-python",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Carpet Python",
    "scientific": "Morelia spilota",
    "rating": 0,
    "venom": [],
    "note": "A patterned non-venomous constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Australia and New Guinea",
    "habitat": "Rainforest, woodland, heath and semi-arid habitats",
    "diet": "Mammals, birds and reptiles",
    "behavior": "Climbs well but also hunts on the ground.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A patterned non-venomous constrictor.",
    "length": "2.0–3.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/0b/Australian-Carpet-Python.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "Amos T Fairchild",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Australian-Carpet-Python.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Amos T Fairchild (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Morelia&species=spilota"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Morelia_spilota"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Morelia%20spilota&searchType=species"
      }
    ]
  },
  {
    "id": "green-anaconda",
    "slug": "green-anaconda",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Green Anaconda",
    "scientific": "Eunectes murinus",
    "rating": 0,
    "venom": [],
    "note": "A very heavy-bodied constrictor; size can pose a danger.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Northern South America",
    "habitat": "Rivers, swamps, marshes and flooded forest",
    "diet": "Fish, birds, mammals and other vertebrates",
    "behavior": "Highly aquatic; ambushes prey in water.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A very heavy-bodied constrictor; size can pose a danger.",
    "length": "3.0–5.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/cc/Eunectes_murinus_%281%29.jpg",
    "imageCredit": "Wikimedia / TimVickers (Public domain)",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "TimVickers",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Eunectes_murinus_(1).jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Eunectes_murinus_(1).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Own work",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Eunectes&species=murinus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Eunectes_murinus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Eunectes%20murinus&searchType=species"
      }
    ]
  },
  {
    "id": "yellow-anaconda",
    "slug": "yellow-anaconda",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Yellow Anaconda",
    "scientific": "Eunectes notaeus",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous constrictor.",
    "family": "Boidae",
    "category": "Boa",
    "region": "South America",
    "habitat": "Wetlands, marshes and river systems",
    "diet": "Fish, birds and small-to-medium mammals",
    "behavior": "Semi-aquatic constrictor.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous constrictor.",
    "length": "2.5–4.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/766784564/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "vmoser",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/766784564",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) vmoser, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Eunectes&species=notaeus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Eunectes_notaeus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Eunectes%20notaeus&searchType=species"
      }
    ]
  },
  {
    "id": "boa-constrictor",
    "slug": "boa-constrictor",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Boa Constrictor",
    "scientific": "Boa constrictor",
    "rating": 0,
    "venom": [],
    "note": "Subdues prey by constriction, not venom.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Central and South America",
    "habitat": "Tropical forest, scrub, woodland and semi-arid areas",
    "diet": "Mammals and birds",
    "behavior": "Ambush constrictor; often active at night.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Subdues prey by constriction, not venom.",
    "length": "2.0–3.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/27/Red-tailed_boa_%28Boa_constrictor_constrictor%29_Rio_Napo.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Charles J. Sharp",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Red-tailed_boa_(Boa_constrictor_constrictor)_Rio_Napo.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Charles J. Sharp (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Boa&species=constrictor"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Boa_constrictor"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Boa%20constrictor&searchType=species"
      }
    ]
  },
  {
    "id": "emerald-tree-boa",
    "slug": "emerald-tree-boa",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Emerald Tree Boa",
    "scientific": "Corallus caninus",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous tree-dwelling boa.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Northern South America",
    "habitat": "Tropical rainforest canopy",
    "diet": "Birds, bats and small mammals",
    "behavior": "Arboreal; uses heat-sensitive pits to locate prey.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous tree-dwelling boa.",
    "length": "1.5–2.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/737961393/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "guillaume_delaitre",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/737961393",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) guillaume_delaitre, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Corallus&species=caninus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Corallus_caninus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Corallus%20caninus&searchType=species"
      }
    ]
  },
  {
    "id": "rainbow-boa",
    "slug": "rainbow-boa",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Rainbow Boa",
    "scientific": "Epicrates cenchria",
    "rating": 0,
    "venom": [],
    "note": "Its scales can show an iridescent sheen.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Central and South America",
    "habitat": "Tropical rainforest, woodland and humid habitats",
    "diet": "Small mammals, birds and lizards",
    "behavior": "Mostly nocturnal and terrestrial or semi-arboreal.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Its scales can show an iridescent sheen.",
    "length": "1.5–2.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/98218837/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "dhfischer",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/98218837",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) dhfischer, some rights reserved (CC BY), uploaded by dhfischer",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Epicrates&species=cenchria"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Epicrates_cenchria"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Epicrates%20cenchria&searchType=species"
      }
    ]
  },
  {
    "id": "corn-snake",
    "slug": "corn-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Corn Snake",
    "scientific": "Pantherophis guttatus",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous rat snake.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeastern United States",
    "habitat": "Pine forest, fields, farms and woodland edges",
    "diet": "Rodents, birds and eggs",
    "behavior": "Mostly terrestrial but climbs well.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous rat snake.",
    "length": "0.9–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/01/Pantherophis_guttatus_Head.jpg",
    "imageCredit": "Wikimedia / Linda Tanner from Los Osos, California, U.S.A. (CC BY 2.0)",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "Linda Tanner from Los Osos, California, U.S.A.",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Pantherophis_guttatus_Head.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Corn Snake\n\nUploaded by berichard",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pantherophis&species=guttatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pantherophis_guttatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pantherophis%20guttatus&searchType=species"
      }
    ],
    "altNames": [
      "Red Rat Snake"
    ]
  },
  {
    "id": "gray-rat-snake",
    "slug": "gray-rat-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category); GBIF Backbone",
    "verifiedAt": "2026-12-02",
    "name": "Gray Rat Snake",
    "scientific": "Pantherophis spiloides",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous colubrid constrictor.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Eastern and central United States",
    "habitat": "Forest, farmland, rocky areas and barns",
    "diet": "Rodents, birds and eggs",
    "behavior": "Good climber; often shelters in trees or buildings.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous colubrid constrictor.",
    "length": "1.0–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/eb/Gray_Ratsnake_%28Pantherophis_spiloides%29_%2843567652625%29_%28cropped%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "Will Brown",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Gray_Ratsnake_(Pantherophis_spiloides)_(43567652625)_(cropped).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Will Brown (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pantherophis&species=spiloides"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pantherophis_spiloides"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pantherophis%20spiloides&searchType=species"
      }
    ],
    "altNames": [
      "Central Rat Snake"
    ]
  },
  {
    "id": "oriental-rat-snake",
    "slug": "oriental-rat-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Oriental Rat Snake",
    "scientific": "Ptyas mucosa",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous snake that actively hunts prey.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South and Southeast Asia",
    "habitat": "Grassland, forest edge, farmland and wetlands",
    "diet": "Rodents, frogs, lizards and birds",
    "behavior": "Fast-moving diurnal hunter.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous snake that actively hunts prey.",
    "length": "1.5–2.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/323553661/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Arun Kumar Thyadi",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/323553661",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "(c) \nArun Kumar Thyadi, some rights reserved (CC BY-SA)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Ptyas&species=mucosa"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Ptyas_mucosa"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Ptyas%20mucosa&searchType=species"
      }
    ]
  },
  {
    "id": "california-kingsnake",
    "slug": "california-kingsnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "California Kingsnake",
    "scientific": "Lampropeltis californiae",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous constrictor that also eats other snakes.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Western United States and northwestern Mexico",
    "habitat": "Desert, scrub, woodland and grassland",
    "diet": "Rodents, lizards, birds and other snakes",
    "behavior": "Terrestrial constrictor; often active at dusk or night.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous constrictor that also eats other snakes.",
    "length": "0.9–1.2 m",
    "activity": "Crepuscular",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b1/Lampropeltis_getula_californiae_-_Kalifornische_Kettennatter.jpg",
    "imageCredit": "Wikimedia / 5snake5 (CC0)",
    "countries": [
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "5snake5",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Lampropeltis_getula_californiae_-_Kalifornische_Kettennatter.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "5snake5 (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Lampropeltis&species=californiae"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Lampropeltis_californiae"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Lampropeltis%20californiae&searchType=species"
      }
    ]
  },
  {
    "id": "milk-snake",
    "slug": "milk-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Milk Snake",
    "scientific": "Lampropeltis triangulum",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous snake; color alone does not establish identity.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "North and Central America",
    "habitat": "Forest, fields, rocky areas and farmland",
    "diet": "Rodents, lizards, birds and eggs",
    "behavior": "Secretive; often shelters under logs and rocks.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous snake; color alone does not establish identity.",
    "length": "0.6–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c9/Eastern_Milk_Snake_%28Lampropeltis_triangulum_triangulum%29_%2827916193197%29.jpg",
    "imagePhotographer": "Will Brown",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Eastern_Milk_Snake_(Lampropeltis_triangulum_triangulum)_(27916193197).jpg",
    "imageCredit": "Wikimedia / Will Brown (CC BY 2.0)",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Eastern Milk Snake (Lampropeltis triangulum triangulum)",
    "countries": [
      "Belize",
      "Costa Rica",
      "Guatemala",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama"
    ],
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Lampropeltis&species=triangulum"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Lampropeltis_triangulum"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Lampropeltis%20triangulum&searchType=species"
      }
    ]
  },
  {
    "id": "common-wolf-snake",
    "slug": "common-wolf-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Common Wolf Snake",
    "scientific": "Lycodon aulicus",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous snake that may resemble a venomous krait.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South and Southeast Asia",
    "habitat": "Gardens, buildings, forest edges and scrub",
    "diet": "Geckos and other small lizards",
    "behavior": "Mostly nocturnal and often found near buildings.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous snake that may resemble a venomous krait.",
    "length": "0.4–0.7 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/84/Indian_wolf_snake_%282013%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Davidvraju",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Indian_wolf_snake_(2013).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Davidvraju (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Lycodon&species=aulicus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Lycodon_aulicus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Lycodon%20aulicus&searchType=species"
      }
    ],
    "bangla": "ঘরগিন্নি"
  },
  {
    "id": "checkered-keelback",
    "slug": "checkered-keelback",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Checkered Keelback",
    "scientific": "Fowlea piscator",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous snake that frequently hunts aquatic prey.",
    "family": "Natricidae",
    "category": "Keelback",
    "region": "South and Southeast Asia",
    "habitat": "Ponds, rice fields, streams and wetlands",
    "diet": "Fish, frogs and tadpoles",
    "behavior": "Semi-aquatic; frequently forages in water.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous snake that frequently hunts aquatic prey.",
    "length": "0.8–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/3e/Checkered_keelback_%28Fowlea_piscator%29_inside_a_fish_tank_at_Diamond_Harbour%2C_WB%2C_In_03.jpg",
    "imageCredit": "Wikimedia / Kingshuk Mondal (CC BY 4.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Kingshuk Mondal",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Checkered_keelback_(Fowlea_piscator)_inside_a_fish_tank_at_Diamond_Harbour,_WB,_In_03.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Own work",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Fowlea&species=piscator"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Fowlea_piscator"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Fowlea%20piscator&searchType=species"
      }
    ],
    "altNames": [
      "Asiatic Water Snake"
    ],
    "bangla": "জলঢোঁড়া"
  },
  {
    "id": "common-sand-boa",
    "slug": "common-sand-boa",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Common Sand Boa",
    "scientific": "Eryx conicus",
    "rating": 0,
    "venom": [],
    "note": "A stout-bodied non-venomous constrictor.",
    "family": "Erycidae",
    "category": "Sand boa",
    "region": "South Asia",
    "habitat": "Dry grassland, scrub and sandy soil",
    "diet": "Rodents, lizards and small birds",
    "behavior": "Burrowing ambush predator.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A stout-bodied non-venomous constrictor.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Near Threatened",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/71/Russells_Boa.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Sandilya Theuerkauf",
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Russells_Boa.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Sandilya Theuerkauf (CC BY-SA 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Eryx&species=conicus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Eryx_conicus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Eryx%20conicus&searchType=species"
      }
    ],
    "altNames": [
      "Indian Sand Boa"
    ],
    "bangla": "বালু বোড়া"
  },
  {
    "id": "red-sand-boa",
    "slug": "red-sand-boa",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Red Sand Boa",
    "scientific": "Eryx johnii",
    "rating": 0,
    "venom": [],
    "note": "A burrowing non-venomous boa.",
    "family": "Erycidae",
    "category": "Sand boa",
    "region": "South Asia",
    "habitat": "Dry scrub, grassland and cultivated land",
    "diet": "Rodents and lizards",
    "behavior": "Burrowing and mostly nocturnal.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A burrowing non-venomous boa.",
    "length": "0.6–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Near Threatened",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/3a/Eryx_johniii.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Sagar khunte",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Eryx_johniii.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Sagar khunte (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Eryx&species=johnii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Eryx_johnii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Eryx%20johnii&searchType=species"
      }
    ]
  },
  {
    "id": "brahminy-blind-snake",
    "slug": "brahminy-blind-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Brahminy Blind Snake",
    "scientific": "Indotyphlops braminus",
    "rating": 0,
    "venom": [],
    "note": "A tiny non-venomous burrowing snake.",
    "family": "Typhlopidae",
    "category": "Blind snake",
    "region": "Tropical regions worldwide (widely introduced)",
    "habitat": "Loose soil, gardens, compost and leaf litter",
    "diet": "Ant and termite eggs, larvae and pupae",
    "behavior": "Tiny fossorial snake; spends most of its life underground.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A tiny non-venomous burrowing snake.",
    "length": "0.1–0.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/dc/Brahminy_blind_snake_%28Indotyphlops_braminus%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "Bangladesh",
      "India",
      "Indonesia",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Sri Lanka",
      "Thailand"
    ],
    "imagePhotographer": "MH Herpetology",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Brahminy_blind_snake_(Indotyphlops_braminus).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "MH Herpetology (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Indotyphlops&species=braminus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Indotyphlops_braminus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Indotyphlops%20braminus&searchType=species"
      }
    ]
  },
  {
    "id": "rough-green-snake",
    "slug": "rough-green-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Rough Green Snake",
    "scientific": "Opheodrys aestivus",
    "rating": 0,
    "venom": [],
    "note": "A slender, non-venomous insect-eating snake.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeastern United States",
    "habitat": "Vegetated fields, shrubs, woodland edges and streamside plants",
    "diet": "Insects and spiders",
    "behavior": "Diurnal and strongly arboreal or shrub-dwelling.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A slender, non-venomous insect-eating snake.",
    "length": "0.6–0.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/4d/Opheodrys_aestivus_-_Turner_Brockman_-_326180046.jpeg",
    "imageCredit": "Wikimedia",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "Turner Brockman",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Opheodrys_aestivus_-_Turner_Brockman_-_326180046.jpeg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Turner Brockman (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Opheodrys&species=aestivus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Opheodrys_aestivus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Opheodrys%20aestivus&searchType=species"
      }
    ]
  },
  {
    "id": "smooth-green-snake",
    "slug": "smooth-green-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Smooth Green Snake",
    "scientific": "Opheodrys vernalis",
    "rating": 0,
    "venom": [],
    "note": "A slender non-venomous snake.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "North America",
    "habitat": "Meadows, grassland, marsh edges and open woodland",
    "diet": "Spiders, insects and other small invertebrates",
    "behavior": "Diurnal; often remains hidden in vegetation.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A slender non-venomous snake.",
    "length": "0.4–0.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/52/Smooth_Green_Snake_%28Opheodrys_vernalis%29.jpg",
    "imageCredit": "Wikimedia / Don F Becker (CC0)",
    "countries": [
      "Canada",
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Don F Becker",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Smooth_Green_Snake_(Opheodrys_vernalis).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Own work",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Opheodrys&species=vernalis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Opheodrys_vernalis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Opheodrys%20vernalis&searchType=species"
      }
    ]
  },
  {
    "id": "common-egg-eating-snake",
    "slug": "common-egg-eating-snake",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Common Egg-eating Snake",
    "scientific": "Dasypeltis scabra",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous snake specialized in eating eggs.",
    "family": "Colubridae",
    "category": "Egg-eating snake",
    "region": "Sub-Saharan Africa",
    "habitat": "Savanna, scrub and open woodland",
    "diet": "Bird eggs",
    "behavior": "Specialized egg-eater; swallows eggs whole.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous snake specialized in eating eggs.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/26/Eierschlange_frisst_Zwergwachtelei.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Angola",
      "Botswana",
      "Cameroon",
      "DR Congo",
      "Ethiopia",
      "Ghana",
      "Kenya",
      "Mozambique",
      "Namibia",
      "Nigeria",
      "South Africa",
      "Tanzania",
      "Uganda",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "de:Benutzer:Mond76",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Eierschlange_frisst_Zwergwachtelei.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Eierschlange_frisst_Zwergwachtelei.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "de:Benutzer:Mond76 (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Dasypeltis&species=scabra"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Dasypeltis_scabra"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Dasypeltis%20scabra&searchType=species"
      }
    ],
    "altNames": [
      "Rhombic Egg-eater"
    ]
  },
  {
    "id": "rubber-boa",
    "slug": "rubber-boa",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Rubber Boa",
    "scientific": "Charina bottae",
    "rating": 0,
    "venom": [],
    "note": "A small non-venomous boa.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Western North America",
    "habitat": "Forest, grassland, rocky slopes and woodland",
    "diet": "Small mammals, birds and lizards",
    "behavior": "Secretive; often shelters under logs and rocks.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A small non-venomous boa.",
    "length": "0.4–0.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/7a/Charina_bottae.jpg",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Charina_bottae.jpg",
    "imageCredit": "Wikimedia (Public domain)",
    "countries": [
      "Canada",
      "Mexico",
      "United States"
    ],
    "imageSource": "https://commons.wikimedia.org/wiki/File:Charina_bottae.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "USDA Forest service, [1]",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Charina&species=bottae"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Charina_bottae"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Charina%20bottae&searchType=species"
      }
    ]
  },
  {
    "id": "rosy-boa",
    "slug": "rosy-boa",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Rosy Boa",
    "scientific": "Lichanura trivirgata",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous constrictor with longitudinal stripes.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Southwestern United States and northwestern Mexico",
    "habitat": "Desert, rocky slopes and dry scrub",
    "diet": "Small mammals, birds and lizards",
    "behavior": "Nocturnal or crepuscular; burrows and shelters in rocks.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous constrictor with longitudinal stripes.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/e8/Rosy_boa_%28Lichanura_trivirgata%29.jpg",
    "imageCredit": "Wikimedia / Robb Hannawacker, while working for Joshua Tree National Park (Public domain)",
    "countries": [
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Robb Hannawacker, while working for Joshua Tree National Park",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Rosy_boa_(Lichanura_trivirgata).jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Rosy_boa_(Lichanura_trivirgata).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "https://www.flickr.com/photos/115357548@N08/12489352304/",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Lichanura&species=trivirgata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Lichanura_trivirgata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Lichanura%20trivirgata&searchType=species"
      }
    ]
  },
  {
    "id": "black-headed-python",
    "slug": "black-headed-python",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Black-headed Python",
    "scientific": "Aspidites melanocephalus",
    "rating": 0,
    "venom": [],
    "note": "A non-venomous python with a dark head.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Northern Australia",
    "habitat": "Arid woodland, grassland and scrub",
    "diet": "Reptiles, small mammals and birds",
    "behavior": "Mostly terrestrial; often shelters in burrows.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A non-venomous python with a dark head.",
    "length": "1.5–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/e4/Aspidites_melanocephalus_188045135.jpg",
    "imageCredit": "Wikimedia / Max Tibby (CC0)",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Max Tibby",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Aspidites_melanocephalus_188045135.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Max Tibby (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Aspidites&species=melanocephalus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Aspidites_melanocephalus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Aspidites%20melanocephalus&searchType=species"
      }
    ]
  },
  {
    "id": "woma-python",
    "slug": "woma-python",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Woma Python",
    "scientific": "Aspidites ramsayi",
    "rating": 0,
    "venom": [],
    "note": "A banded non-venomous constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Australia",
    "habitat": "Arid and semi-arid grassland, scrub and woodland",
    "diet": "Reptiles, small mammals and birds",
    "behavior": "Terrestrial and often nocturnal.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A banded non-venomous constrictor.",
    "length": "1.5–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/63/Aspidites_ramsayi_-Australia_Zoo%2C_Queensland%2C_Australia-8a.jpg",
    "imageCredit": "Wikimedia / Brian Gratwicke (CC BY 2.0)",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Brian Gratwicke",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Aspidites_ramsayi_-Australia_Zoo,_Queensland,_Australia-8a.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Brian Gratwicke (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Aspidites&species=ramsayi"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Aspidites_ramsayi"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Aspidites%20ramsayi&searchType=species"
      }
    ]
  },
  {
    "id": "eastern-indigo-snake",
    "slug": "eastern-indigo-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Eastern Indigo Snake",
    "scientific": "Drymarchon couperi",
    "rating": 0,
    "venom": [],
    "note": "A large non-venomous snake.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeastern United States",
    "habitat": "Longleaf pine forest, scrub and open woodland",
    "diet": "Rodents, frogs, lizards, birds and other snakes",
    "behavior": "Large, active diurnal hunter.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "A large non-venomous snake.",
    "length": "1.5–2.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/16/Eastern_indigo_snake_drymarchon_corais_couperi.jpg",
    "imageCredit": "Wikimedia / Pattavina Pete, U.S. Fish and Wildlife Service (Public domain)",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "Pattavina Pete, U.S. Fish and Wildlife Service",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Eastern_indigo_snake_drymarchon_corais_couperi.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Eastern_indigo_snake_drymarchon_corais_couperi.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Pattavina Pete, U.S. Fish and Wildlife Service (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Drymarchon&species=couperi"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Drymarchon_couperi"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Drymarchon%20couperi&searchType=species"
      }
    ]
  },
  {
    "id": "equatorial-spitting-cobra",
    "slug": "equatorial-spitting-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Equatorial Spitting Cobra",
    "scientific": "Naja sumatrana",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Spitting cobra whose venom can cause severe local tissue damage and eye injury.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southeast Asia",
    "habitat": "Lowland forest, mangroves and farmland",
    "diet": "Rodents, frogs and other snakes",
    "behavior": "Terrestrial; can spray venom at the eyes.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Spitting cobra whose venom can cause severe local tissue damage and eye injury.",
    "length": "0.9–1.4 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/5c/Naja_sumatrana_Hardwicke.jpg",
    "imageCredit": "Wikimedia / Thomas Hardwicke (Public domain)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Thomas Hardwicke",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Naja_sumatrana_Hardwicke.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_sumatrana_Hardwicke.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Thomas Hardwicke (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=sumatrana"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_sumatrana"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20sumatrana&searchType=species"
      }
    ]
  },
  {
    "id": "javan-spitting-cobra",
    "slug": "javan-spitting-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Javan Spitting Cobra",
    "scientific": "Naja sputatrix",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Venom can cause serious local damage; a common cause of bites in Java.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Indonesia",
    "habitat": "Forest edges, rice fields and villages",
    "diet": "Rodents, frogs and birds",
    "behavior": "Terrestrial and defensive when cornered.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Venom can cause serious local damage; a common cause of bites in Java.",
    "length": "1.0–1.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/769763310/large.jpg",
    "imageCredit": "iNaturalist / Aditia Pratama (CC BY 4.0)",
    "countries": [
      "Indonesia"
    ],
    "imagePhotographer": "Aditia Pratama",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/769763310",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) Aditia Pratama, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=sputatrix"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_sputatrix"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20sputatrix&searchType=species"
      }
    ]
  },
  {
    "id": "indochinese-spitting-cobra",
    "slug": "indochinese-spitting-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Indochinese Spitting Cobra",
    "scientific": "Naja siamensis",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Spitting cobra; venom can damage eyes and cause painful local swelling.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southeast Asia",
    "habitat": "Open woodland, grassland and farmland",
    "diet": "Rodents, frogs and lizards",
    "behavior": "Terrestrial; spits venom when threatened.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Spitting cobra; venom can damage eyes and cause painful local swelling.",
    "length": "0.9–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/84/Naja_siamensis_%28Indochinese_Spitting_Cobra%29_%2842934083452%29.jpg",
    "imageCredit": "Wikimedia / Gee (CC BY 2.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Gee",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_siamensis_(Indochinese_Spitting_Cobra)_(42934083452).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Gee (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=siamensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_siamensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20siamensis&searchType=species"
      }
    ],
    "altNames": [
      "Siamese Spitting Cobra"
    ]
  },
  {
    "id": "arabian-cobra",
    "slug": "arabian-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Arabian Cobra",
    "scientific": "Naja arabica",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Potent neurotoxic venom; bites can cause paralysis and require urgent care.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Arabian Peninsula",
    "habitat": "Rocky wadis, desert scrub and farmland",
    "diet": "Rodents, birds and lizards",
    "behavior": "Terrestrial; active at dusk and night.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Potent neurotoxic venom; bites can cause paralysis and require urgent care.",
    "length": "1.2–1.8 m",
    "activity": "Crepuscular",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/610688897/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Oman",
      "Saudi Arabia",
      "United Arab Emirates",
      "Yemen"
    ],
    "imagePhotographer": "m_burger",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://www.inaturalist.org/photos/610688897",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "m_burger (CC0) — via iNaturalist",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=arabica"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_arabica"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20arabica&searchType=species"
      }
    ]
  },
  {
    "id": "senegalese-cobra",
    "slug": "senegalese-cobra",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Senegalese Cobra",
    "scientific": "Naja senegalensis",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Large savanna cobra with fast-acting neurotoxic venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "West Africa",
    "habitat": "Savanna, grassland and farmland",
    "diet": "Rodents, birds and frogs",
    "behavior": "Terrestrial and alert; hoods when threatened.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Large savanna cobra with fast-acting neurotoxic venom.",
    "length": "1.5–2.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/541791/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Cameroon",
      "Ghana",
      "Nigeria"
    ],
    "imagePhotographer": "Lies Van Rompaey",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/541791",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) Lies Van Rompaey, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=senegalensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_senegalensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20senegalensis&searchType=species"
      }
    ]
  },
  {
    "id": "snouted-cobra",
    "slug": "snouted-cobra",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Snouted Cobra",
    "scientific": "Naja annulifera",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "One of Africa's largest cobras; envenoming can be severe.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southern Africa",
    "habitat": "Savanna, woodland and rocky hills",
    "diet": "Rodents, birds and other snakes",
    "behavior": "Terrestrial; often near water and burrows.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "One of Africa's largest cobras; envenoming can be severe.",
    "length": "1.8–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/42/Snouted_Cobra_-_in_Egypt.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Angola",
      "Botswana",
      "Mozambique",
      "Namibia",
      "South Africa",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "Sonnqor",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Snouted_Cobra_-_in_Egypt.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Sonnqor (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=annulifera"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_annulifera"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20annulifera&searchType=species"
      }
    ]
  },
  {
    "id": "anchietas-cobra",
    "slug": "anchietas-cobra",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Anchieta's Cobra",
    "scientific": "Naja anchietae",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Southern African cobra with potent neurotoxic venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southern Africa",
    "habitat": "Savanna and dry woodland",
    "diet": "Rodents, frogs and birds",
    "behavior": "Terrestrial; shy but quick to defend itself.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Southern African cobra with potent neurotoxic venom.",
    "length": "1.0–1.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/3b/Anchieta%27s_cobra_%28Naja_anchietae%29_by_Dirk_Froebel_%28cropped%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Angola",
      "Botswana",
      "Mozambique",
      "Namibia",
      "South Africa",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "Dirk Froebel",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Anchieta%27s_cobra_(Naja_anchietae)_by_Dirk_Froebel_(cropped).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Dirk Froebel (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=anchietae"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_anchietae"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20anchietae&searchType=species"
      }
    ]
  },
  {
    "id": "red-spitting-cobra",
    "slug": "red-spitting-cobra",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Red Spitting Cobra",
    "scientific": "Naja pallida",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Reddish spitting cobra; venom is dangerous to the eyes and skin.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "East Africa",
    "habitat": "Dry savanna, scrub and semi-desert",
    "diet": "Rodents, lizards and frogs",
    "behavior": "Terrestrial; can spit venom accurately.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Reddish spitting cobra; venom is dangerous to the eyes and skin.",
    "length": "0.8–1.3 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/db/Naja_pallida%2C_Boston.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Ethiopia",
      "Kenya",
      "Tanzania",
      "Uganda"
    ],
    "imagePhotographer": "Steven G. Johnson",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_pallida,_Boston.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Steven G. Johnson (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=pallida"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_pallida"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20pallida&searchType=species"
      }
    ]
  },
  {
    "id": "ashes-spitting-cobra",
    "slug": "ashes-spitting-cobra",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Ashe's Spitting Cobra",
    "scientific": "Naja ashei",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Very large spitting cobra of East Africa; spits venom over a long distance.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "East Africa",
    "habitat": "Dry savanna and coastal scrub",
    "diet": "Rodents, birds and other snakes",
    "behavior": "Terrestrial; spits venom when threatened.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Very large spitting cobra of East Africa; spits venom over a long distance.",
    "length": "1.8–2.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/96/Naja_ashei.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Ethiopia",
      "Kenya",
      "Tanzania",
      "Uganda"
    ],
    "imagePhotographer": "rasenior",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_ashei.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "rasenior (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=ashei"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_ashei"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20ashei&searchType=species"
      }
    ]
  },
  {
    "id": "central-asian-cobra",
    "slug": "central-asian-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Central Asian Cobra",
    "scientific": "Naja oxiana",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Highly neurotoxic cobra of Central Asia; bites can cause rapid paralysis.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Central Asia",
    "habitat": "Dry plains, foothills and river valleys",
    "diet": "Rodents, frogs and birds",
    "behavior": "Terrestrial; active in warm months.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Highly neurotoxic cobra of Central Asia; bites can cause rapid paralysis.",
    "length": "1.0–1.5 m",
    "activity": "Diurnal",
    "conservation": "Near Threatened",
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/86/Naja_oxiana_Caspian_cobra_in_a_defensive_posture.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Afghanistan",
      "Kazakhstan",
      "Kyrgyzstan",
      "Tajikistan",
      "Turkmenistan",
      "Uzbekistan"
    ],
    "imagePhotographer": "Omid Mozaffari",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_oxiana_Caspian_cobra_in_a_defensive_posture.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Omid Mozaffari (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=oxiana"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_oxiana"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20oxiana&searchType=species"
      }
    ]
  },
  {
    "id": "chinese-cobra",
    "slug": "chinese-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Chinese Cobra",
    "scientific": "Naja atra",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Common cobra of southern China; venom can cause paralysis and tissue damage.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "East Asia",
    "habitat": "Forest, farmland and wetlands",
    "diet": "Rodents, frogs and birds",
    "behavior": "Terrestrial; defensive and quick to hood.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Common cobra of southern China; venom can cause paralysis and tissue damage.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/49/Naja_atra_%2803%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "China",
      "Japan",
      "South Korea",
      "Taiwan"
    ],
    "imagePhotographer": "Thomas Brown",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_atra_(03).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Thomas Brown (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=atra"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_atra"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20atra&searchType=species"
      }
    ],
    "altNames": [
      "Taiwan Cobra"
    ]
  },
  {
    "id": "burmese-spitting-cobra",
    "slug": "burmese-spitting-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Burmese Spitting Cobra",
    "scientific": "Naja mandalayensis",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Spitting cobra found only in Myanmar; venom can injure eyes.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Myanmar",
    "habitat": "Dry plains and farmland",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; spits venom when threatened.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Spitting cobra found only in Myanmar; venom can injure eyes.",
    "length": "0.9–1.4 m",
    "activity": "Nocturnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/ee/Naja_mandalayensis_%28Chao_Li%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Myanmar"
    ],
    "imagePhotographer": "Oxus4",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Naja_mandalayensis_(Chao_Li).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Oxus4 (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Naja&species=mandalayensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Naja_mandalayensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Naja%20mandalayensis&searchType=species"
      }
    ]
  },
  {
    "id": "sunda-king-cobra",
    "slug": "sunda-king-cobra",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Sunda King Cobra",
    "scientific": "Ophiophagus bungarus",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Close relative of the king cobra, among the world's longest venomous snakes.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southeast Asia",
    "habitat": "Rainforest and forest edges",
    "diet": "Other snakes, especially rat snakes",
    "behavior": "Diurnal hunter of other snakes.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Close relative of the king cobra, among the world's longest venomous snakes.",
    "length": "3.0–4.5 m",
    "activity": "Diurnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/de/A_royal_meal_-_Flickr_-_Lip_Kee.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Lip Kee from Singapore, Republic of Singapore",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:A_royal_meal_-_Flickr_-_Lip_Kee.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Lip Kee from Singapore, Republic of Singapore (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Ophiophagus&species=bungarus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Ophiophagus_bungarus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Ophiophagus%20bungarus&searchType=species"
      }
    ]
  },
  {
    "id": "jamesons-mamba",
    "slug": "jamesons-mamba",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Jameson's Mamba",
    "scientific": "Dendroaspis jamesoni",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Fast, arboreal mamba with rapidly acting neurotoxic venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Central and West Africa",
    "habitat": "Rainforest and woodland",
    "diet": "Birds, rodents and bats",
    "behavior": "Arboreal and very fast-moving.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Fast, arboreal mamba with rapidly acting neurotoxic venom.",
    "length": "1.5–2.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/50/Black-tailed_Jameson%27s_Mamba_%28Dendroaspis_jamesoni_kaimosae%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cameroon",
      "DR Congo",
      "Ghana",
      "Nigeria"
    ],
    "imagePhotographer": "Richard RoZ",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Black-tailed_Jameson%27s_Mamba_(Dendroaspis_jamesoni_kaimosae).jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Black-tailed_Jameson%27s_Mamba_(Dendroaspis_jamesoni_kaimosae).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Richard RoZ (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Dendroaspis&species=jamesoni"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Dendroaspis_jamesoni"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Dendroaspis%20jamesoni&searchType=species"
      }
    ],
    "altNames": [
      "Jameson's Green Mamba"
    ]
  },
  {
    "id": "western-green-mamba",
    "slug": "western-green-mamba",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Western Green Mamba",
    "scientific": "Dendroaspis viridis",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Slender green tree mamba; venom can cause rapid paralysis.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "West Africa",
    "habitat": "Rainforest and coastal forest",
    "diet": "Birds, bats and rodents",
    "behavior": "Arboreal; shy and quick to flee.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Slender green tree mamba; venom can cause rapid paralysis.",
    "length": "1.5–2.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/de/Dendroaspis_viridisPCCA20051227-1885B.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cameroon",
      "Ghana",
      "Nigeria"
    ],
    "imagePhotographer": "Patrick Coin no u(Patrick Coin)",
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Dendroaspis_viridisPCCA20051227-1885B.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Patrick Coin no u(Patrick Coin) (CC BY-SA 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Dendroaspis&species=viridis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Dendroaspis_viridis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Dendroaspis%20viridis&searchType=species"
      }
    ]
  },
  {
    "id": "malayan-krait",
    "slug": "malayan-krait",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Malayan Krait",
    "scientific": "Bungarus candidus",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Highly neurotoxic krait; bites may be painless at first but can be fatal.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southeast Asia",
    "habitat": "Forest, farmland and wetlands",
    "diet": "Other snakes and lizards",
    "behavior": "Nocturnal; often found near water.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Highly neurotoxic krait; bites may be painless at first but can be fatal.",
    "length": "1.0–1.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/13/Bungar_candi_120608-0343_krw.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Wibowo Djatmiko (Wie146)",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bungar_candi_120608-0343_krw.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Wibowo Djatmiko (Wie146) (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bungarus&species=candidus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bungarus_candidus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bungarus%20candidus&searchType=species"
      }
    ]
  },
  {
    "id": "greater-black-krait",
    "slug": "greater-black-krait",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Greater Black Krait",
    "scientific": "Bungarus niger",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Black krait with potent neurotoxic venom; bites can cause paralysis.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "South Asia",
    "habitat": "Forest, hills and farmland",
    "diet": "Other snakes and rodents",
    "behavior": "Nocturnal and secretive.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Black krait with potent neurotoxic venom; bites can cause paralysis.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/08/Black_krait_%28Bungarus_niger%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Jijomodak007",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Black_krait_(Bungarus_niger).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Jijomodak007 (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bungarus&species=niger"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bungarus_niger"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bungarus%20niger&searchType=species"
      }
    ]
  },
  {
    "id": "lesser-black-krait",
    "slug": "lesser-black-krait",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Lesser Black Krait",
    "scientific": "Bungarus lividus",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Small black krait of the Himalayan foothills; neurotoxic venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "South Asia",
    "habitat": "Forest and farmland in the foothills",
    "diet": "Other snakes and small mammals",
    "behavior": "Nocturnal; hides under logs and stones.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Small black krait of the Himalayan foothills; neurotoxic venom.",
    "length": "0.7–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a0/Bungarus_lividus%2C_Lesser_Black_Krait_at_Jalpaiguri%2C_India.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Sp.herp",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bungarus_lividus,_Lesser_Black_Krait_at_Jalpaiguri,_India.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Sp.herp (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bungarus&species=lividus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bungarus_lividus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bungarus%20lividus&searchType=species"
      }
    ]
  },
  {
    "id": "walls-krait",
    "slug": "walls-krait",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Wall's Krait",
    "scientific": "Bungarus walli",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Krait of northern India, Nepal and Bangladesh; highly neurotoxic.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "South Asia",
    "habitat": "Lowland forest, farmland and wetlands",
    "diet": "Other snakes and rodents",
    "behavior": "Nocturnal; often near water.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Krait of northern India, Nepal and Bangladesh; highly neurotoxic.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/61/Bungarus_Walli_Wall_by_Ganesh_Sah.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Ganesh SahSudi",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bungarus_Walli_Wall_by_Ganesh_Sah.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Ganesh SahSudi (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bungarus&species=walli"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bungarus_walli"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bungarus%20walli&searchType=species"
      }
    ]
  },
  {
    "id": "sind-krait",
    "slug": "sind-krait",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Sind Krait",
    "scientific": "Bungarus sindanus",
    "rating": 5,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Desert and plains krait with very potent neurotoxic venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "South Asia",
    "habitat": "Dry plains, scrub and farmland",
    "diet": "Other snakes and rodents",
    "behavior": "Nocturnal and secretive.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Desert and plains krait with very potent neurotoxic venom.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/3e/Sind_Krait.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Sp.herp",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Sind_Krait.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Sp.herp (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bungarus&species=sindanus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bungarus_sindanus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bungarus%20sindanus&searchType=species"
      }
    ]
  },
  {
    "id": "red-headed-krait",
    "slug": "red-headed-krait",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Red-headed Krait",
    "scientific": "Bungarus flaviceps",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Striking red-headed krait; venom can cause paralysis.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southeast Asia",
    "habitat": "Rainforest and forest streams",
    "diet": "Other snakes and lizards",
    "behavior": "Nocturnal; often near streams.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Striking red-headed krait; venom can cause paralysis.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/ce/Bungarus_flaviceps_191365952.jpg",
    "imageCredit": "Wikimedia / Marius Burger (CC0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Marius Burger",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bungarus_flaviceps_191365952.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Marius Burger (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bungarus&species=flaviceps"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bungarus_flaviceps"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bungarus%20flaviceps&searchType=species"
      }
    ]
  },
  {
    "id": "northeastern-hill-krait",
    "slug": "northeastern-hill-krait",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Northeastern Hill Krait",
    "scientific": "Bungarus bungaroides",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Hill krait of the eastern Himalayas; neurotoxic venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Himalayas and Northeast India",
    "habitat": "Montane forest and streams",
    "diet": "Other snakes and small vertebrates",
    "behavior": "Nocturnal and secretive.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Hill krait of the eastern Himalayas; neurotoxic venom.",
    "length": "0.9–1.4 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2b/Bungarus_bungaroides.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "India"
    ],
    "imagePhotographer": "Animish Mandrekar",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bungarus_bungaroides.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Animish Mandrekar (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bungarus&species=bungaroides"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bungarus_bungaroides"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bungarus%20bungaroides&searchType=species"
      }
    ]
  },
  {
    "id": "painted-coral-snake",
    "slug": "painted-coral-snake",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Painted Coral Snake",
    "scientific": "Micrurus corallinus",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Colourful coral snake; venom can cause paralysis.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "South America",
    "habitat": "Atlantic rainforest and leaf litter",
    "diet": "Other snakes and lizards",
    "behavior": "Secretive; burrows in leaf litter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Colourful coral snake; venom can cause paralysis.",
    "length": "0.6–0.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/30/Micrurus_corallinus_-_Jonathan_Lorencetti_Ehlert_-_345266865.jpeg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Jonathan Lorencetti Ehlert",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Micrurus_corallinus_-_Jonathan_Lorencetti_Ehlert_-_345266865.jpeg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Jonathan Lorencetti Ehlert (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Micrurus&species=corallinus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Micrurus_corallinus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Micrurus%20corallinus&searchType=species"
      }
    ]
  },
  {
    "id": "south-american-coral-snake",
    "slug": "south-american-coral-snake",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "South American Coral Snake",
    "scientific": "Micrurus lemniscatus",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Widespread coral snake with potent neurotoxic venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "South America",
    "habitat": "Forest, savanna and wetlands",
    "diet": "Other snakes and lizards",
    "behavior": "Terrestrial and secretive.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Widespread coral snake with potent neurotoxic venom.",
    "length": "0.7–1.1 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2a/Micrurus_lemniscatus.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Lvulgaris",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Micrurus_lemniscatus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Lvulgaris (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Micrurus&species=lemniscatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Micrurus_lemniscatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Micrurus%20lemniscatus&searchType=species"
      }
    ]
  },
  {
    "id": "texas-coral-snake",
    "slug": "texas-coral-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Texas Coral Snake",
    "scientific": "Micrurus tener",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Brightly banded coral snake; venom can cause paralysis.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "South-central United States and Mexico",
    "habitat": "Woodland, scrub and rocky areas",
    "diet": "Other snakes and lizards",
    "behavior": "Secretive; often under logs and rocks.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Brightly banded coral snake; venom can cause paralysis.",
    "length": "0.5–0.9 m",
    "activity": "Crepuscular",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/57/Micrurus_tener_280310738.jpg",
    "imageCredit": "Wikimedia / Wendy McCrady (CC BY 4.0)",
    "countries": [
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Wendy McCrady",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Micrurus_tener_280310738.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Wendy McCrady (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Micrurus&species=tener"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Micrurus_tener"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Micrurus%20tener&searchType=species"
      }
    ]
  },
  {
    "id": "central-american-coral-snake",
    "slug": "central-american-coral-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Central American Coral Snake",
    "scientific": "Micrurus nigrocinctus",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Coral snake of Central America; neurotoxic venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Central America",
    "habitat": "Rainforest and forest edges",
    "diet": "Other snakes and lizards",
    "behavior": "Terrestrial and secretive.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Coral snake of Central America; neurotoxic venom.",
    "length": "0.6–0.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/5d/Coralillo_%28Micrurus_nigrocinctus%29_%286955307478%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Belize",
      "Costa Rica",
      "Guatemala",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama"
    ],
    "imagePhotographer": "J. Paulo Carbajal-Borges from Morelia, México",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Coralillo_(Micrurus_nigrocinctus)_(6955307478).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "J. Paulo Carbajal-Borges from Morelia, México (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Micrurus&species=nigrocinctus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Micrurus_nigrocinctus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Micrurus%20nigrocinctus&searchType=species"
      }
    ]
  },
  {
    "id": "aquatic-coral-snake",
    "slug": "aquatic-coral-snake",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Aquatic Coral Snake",
    "scientific": "Micrurus surinamensis",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Large coral snake that hunts in Amazonian waters.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Amazon Basin",
    "habitat": "Swamps, rivers and flooded forest",
    "diet": "Fish and eels",
    "behavior": "Aquatic and secretive.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Large coral snake that hunts in Amazonian waters.",
    "length": "0.8–1.4 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d9/Elapidae-_Micrurus_surinamensis_%28Aquatic_Coral_Snake%29.jpg",
    "imageCredit": "Wikimedia / Kristof Zyskowski & Yulia Bereshpolova (CC BY 2.0)",
    "countries": [
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "Peru",
      "Venezuela"
    ],
    "imagePhotographer": "Kristof Zyskowski & Yulia Bereshpolova",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Elapidae-_Micrurus_surinamensis_(Aquatic_Coral_Snake).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Kristof Zyskowski & Yulia Bereshpolova (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Micrurus&species=surinamensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Micrurus_surinamensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Micrurus%20surinamensis&searchType=species"
      }
    ]
  },
  {
    "id": "black-tiger-snake",
    "slug": "black-tiger-snake",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "requires expert review",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Black Tiger Snake",
    "scientific": "Notechis ater",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Myotoxic"
    ],
    "note": "Island tiger snake with potent venom affecting nerves and muscle.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southern Australia",
    "habitat": "Coastal islands, wetlands and scrub",
    "diet": "Frogs, birds and small mammals",
    "behavior": "Terrestrial; basks and hunts by day.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Island tiger snake with potent venom affecting nerves and muscle.",
    "length": "1.0–1.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/e5/Notechis_scutatus_260523890.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Max Tibby",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Notechis_scutatus_260523890.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Max Tibby (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Notechis&species=ater"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Notechis_ater"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Notechis%20ater&searchType=species"
      }
    ]
  },
  {
    "id": "dugite",
    "slug": "dugite",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Dugite",
    "scientific": "Pseudonaja affinis",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Procoagulant"
    ],
    "note": "Western Australian brown snake; venom can cause clotting problems and paralysis.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Western Australia",
    "habitat": "Coastal dunes, woodland and suburbs",
    "diet": "Rodents, lizards and frogs",
    "behavior": "Diurnal and fast-moving.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Western Australian brown snake; venom can cause clotting problems and paralysis.",
    "length": "1.2–1.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c0/Pseudonaja_affinis_30418354.jpg",
    "imageCredit": "Wikimedia / Valentin Moser (CC BY 4.0)",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Valentin Moser",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Pseudonaja_affinis_30418354.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Valentin Moser (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pseudonaja&species=affinis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pseudonaja_affinis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pseudonaja%20affinis&searchType=species"
      }
    ],
    "altNames": [
      "Spotted Brown Snake"
    ]
  },
  {
    "id": "western-brown-snake",
    "slug": "western-brown-snake",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Western Brown Snake",
    "scientific": "Pseudonaja nuchalis",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Procoagulant"
    ],
    "note": "Widespread Australian brown snake with dangerous venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Australia",
    "habitat": "Arid plains, woodland and grassland",
    "diet": "Rodents, lizards and frogs",
    "behavior": "Diurnal and alert.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Widespread Australian brown snake with dangerous venom.",
    "length": "1.2–1.8 m",
    "activity": "Diurnal",
    "conservation": "Data Deficient",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/f9/Western_Brown_snake.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Andy",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Western_Brown_snake.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Andy (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pseudonaja&species=nuchalis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pseudonaja_nuchalis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pseudonaja%20nuchalis&searchType=species"
      }
    ]
  },
  {
    "id": "peninsula-brown-snake",
    "slug": "peninsula-brown-snake",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Peninsula Brown Snake",
    "scientific": "Pseudonaja inframacula",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Procoagulant"
    ],
    "note": "Brown snake of South Australia; venom affects clotting and nerves.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "South Australia",
    "habitat": "Mallee, woodland and farmland",
    "diet": "Rodents and lizards",
    "behavior": "Diurnal and terrestrial.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Brown snake of South Australia; venom affects clotting and nerves.",
    "length": "1.2–1.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/751678309/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "tomrundle",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://www.inaturalist.org/photos/751678309",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "tomrundle (CC0) — via iNaturalist",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pseudonaja&species=inframacula"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pseudonaja_inframacula"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pseudonaja%20inframacula&searchType=species"
      }
    ]
  },
  {
    "id": "mulga-snake",
    "slug": "mulga-snake",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Mulga Snake",
    "scientific": "Pseudechis australis",
    "rating": 4,
    "venom": [
      "Myotoxic",
      "Neurotoxic"
    ],
    "note": "Large Australian elapid, also called the king brown snake; venom damages muscle.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Australia",
    "habitat": "Arid woodland, scrub and rocky areas",
    "diet": "Frogs, lizards, snakes and mammals",
    "behavior": "Terrestrial; active day and night in heat.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Large Australian elapid, also called the king brown snake; venom damages muscle.",
    "length": "1.8–2.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/767487667/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "bitsandbugs",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://www.inaturalist.org/photos/767487667",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "bitsandbugs (CC0) — via iNaturalist",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pseudechis&species=australis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pseudechis_australis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pseudechis%20australis&searchType=species"
      }
    ],
    "altNames": [
      "King Brown Snake"
    ]
  },
  {
    "id": "colletts-snake",
    "slug": "colletts-snake",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Collett's Snake",
    "scientific": "Pseudechis colletti",
    "rating": 4,
    "venom": [
      "Myotoxic"
    ],
    "note": "Queensland black snake with muscle-damaging venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Queensland, Australia",
    "habitat": "Black-soil plains and grassland",
    "diet": "Frogs, lizards and rodents",
    "behavior": "Terrestrial; often active at night.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Queensland black snake with muscle-damaging venom.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/cc/Serpent_de_collett_ou_pseudoechis_colletti.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Paskual13",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Serpent_de_collett_ou_pseudoechis_colletti.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Paskual13 (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pseudechis&species=colletti"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pseudechis_colletti"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pseudechis%20colletti&searchType=species"
      }
    ]
  },
  {
    "id": "spotted-black-snake",
    "slug": "spotted-black-snake",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Spotted Black Snake",
    "scientific": "Pseudechis guttatus",
    "rating": 3,
    "venom": [
      "Myotoxic"
    ],
    "note": "Spotted black snake of eastern Australia; venom can damage muscle.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Eastern Australia",
    "habitat": "Woodland, grassland and farmland",
    "diet": "Frogs, lizards and small mammals",
    "behavior": "Terrestrial and secretive.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Spotted black snake of eastern Australia; venom can damage muscle.",
    "length": "1.0–1.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/755869611/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "samwesty",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/755869611",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) samwesty, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pseudechis&species=guttatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pseudechis_guttatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pseudechis%20guttatus&searchType=species"
      }
    ]
  },
  {
    "id": "broad-headed-snake",
    "slug": "broad-headed-snake",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Broad-headed Snake",
    "scientific": "Hoplocephalus bungaroides",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Endangered Sydney-basin snake that shelters under sandstone rocks.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "New South Wales, Australia",
    "habitat": "Sandstone woodland and rocky outcrops",
    "diet": "Lizards and frogs",
    "behavior": "Nocturnal; shelters under rocks.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Endangered Sydney-basin snake that shelters under sandstone rocks.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Vulnerable",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/372848602/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "donna90673",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/372848602",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) donna90673, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hoplocephalus&species=bungaroides"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hoplocephalus_bungaroides"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hoplocephalus%20bungaroides&searchType=species"
      }
    ]
  },
  {
    "id": "desert-death-adder",
    "slug": "desert-death-adder",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Desert Death Adder",
    "scientific": "Acanthophis pyrrhus",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Desert death adder that ambushes prey with a twitching, worm-like tail tip.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Central and Western Australia",
    "habitat": "Spinifex desert and rocky plains",
    "diet": "Lizards, frogs and small mammals",
    "behavior": "Ambush hunter; lies buried in sand.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Desert death adder that ambushes prey with a twitching, worm-like tail tip.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/766865313/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "third_silence_photo",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/766865313",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "(c) third_silence_photo, some rights reserved (CC BY-SA)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Acanthophis&species=pyrrhus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Acanthophis_pyrrhus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Acanthophis%20pyrrhus&searchType=species"
      }
    ]
  },
  {
    "id": "northern-death-adder",
    "slug": "northern-death-adder",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Northern Death Adder",
    "scientific": "Acanthophis praelongus",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Northern death adder with fast-acting neurotoxic venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Northern Australia and New Guinea",
    "habitat": "Woodland, grassland and rocky areas",
    "diet": "Lizards, frogs and small mammals",
    "behavior": "Ambush hunter; uses its tail as a lure.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Northern death adder with fast-acting neurotoxic venom.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2c/Acanthophis_praelongus_-_Lawrence_Hylton_-_475449098_%28cropped%29.jpeg",
    "imageCredit": "Wikimedia / Lawrence Hylton (CC BY 4.0)",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "Lawrence Hylton",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Acanthophis_praelongus_-_Lawrence_Hylton_-_475449098_(cropped).jpeg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Lawrence Hylton (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Acanthophis&species=praelongus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Acanthophis_praelongus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Acanthophis%20praelongus&searchType=species"
      }
    ]
  },
  {
    "id": "rough-scaled-snake",
    "slug": "rough-scaled-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Rough-scaled Snake",
    "scientific": "Tropidechis carinatus",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Procoagulant"
    ],
    "note": "Keel-scaled elapid of wetlands; venom affects clotting.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Australia and New Guinea",
    "habitat": "Wetlands, swamps and riverbanks",
    "diet": "Frogs and small fish",
    "behavior": "Terrestrial and semi-aquatic.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Keel-scaled elapid of wetlands; venom affects clotting.",
    "length": "0.7–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/62/Tropidechis_carinatus-0124.JPG",
    "imageCredit": "Wikimedia / Danny S. (CC BY-SA 4.0)",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "Danny S.",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Tropidechis_carinatus-0124.JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Danny S. (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Tropidechis&species=carinatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Tropidechis_carinatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Tropidechis%20carinatus&searchType=species"
      }
    ]
  },
  {
    "id": "yellow-faced-whip-snake",
    "slug": "yellow-faced-whip-snake",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Yellow-faced Whip Snake",
    "scientific": "Demansia psammophis",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Fast whip snake with mild venom; bites usually cause only local pain.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Australia",
    "habitat": "Woodland, grassland and rocky areas",
    "diet": "Lizards, especially skinks",
    "behavior": "Diurnal and very fast-moving.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Fast whip snake with mild venom; bites usually cause only local pain.",
    "length": "0.6–0.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/770118166/large.jpg",
    "imageCredit": "iNaturalist / Melanie Newfield (CC BY 4.0)",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Melanie Newfield",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/770118166",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) Melanie Newfield, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Demansia&species=psammophis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Demansia_psammophis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Demansia%20psammophis&searchType=species"
      }
    ]
  },
  {
    "id": "moon-snake",
    "slug": "moon-snake",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Moon Snake",
    "scientific": "Furina ornata",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Small nocturnal elapid with mild venom; feeds mainly on skinks.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Australia",
    "habitat": "Arid woodland and grassland",
    "diet": "Skinks and other lizards",
    "behavior": "Nocturnal and secretive.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Small nocturnal elapid with mild venom; feeds mainly on skinks.",
    "length": "0.4–0.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/588291348/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "bmbourassa",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/588291348",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) bmbourassa, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Furina&species=ornata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Furina_ornata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Furina%20ornata&searchType=species"
      }
    ]
  },
  {
    "id": "eastern-bandy-bandy",
    "slug": "eastern-bandy-bandy",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Eastern Bandy-bandy",
    "scientific": "Vermicella annulata",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Black-and-white banded snake with mild venom; eats blind snakes.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Eastern Australia",
    "habitat": "Woodland and forest edges",
    "diet": "Blind snakes",
    "behavior": "Nocturnal and burrowing.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Black-and-white banded snake with mild venom; eats blind snakes.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/5e/Vermicella_annulata_104704104.jpg",
    "imageCredit": "Wikimedia / Zac Holt (CC0)",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Zac Holt",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Vermicella_annulata_104704104.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Zac Holt (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Vermicella&species=annulata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Vermicella_annulata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Vermicella%20annulata&searchType=species"
      }
    ]
  },
  {
    "id": "coral-shield-cobra",
    "slug": "coral-shield-cobra",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Coral Shield Cobra",
    "scientific": "Aspidelaps lubricus",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Small southern African cobra with a shield-like snout; venom can be dangerous.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southern Africa",
    "habitat": "Dry savanna and rocky areas",
    "diet": "Rodents, lizards and frogs",
    "behavior": "Nocturnal; burrows and shelters under rocks.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Small southern African cobra with a shield-like snout; venom can be dangerous.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/36/Aspidelaps_lubricus_cropped.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Angola",
      "Botswana",
      "Mozambique",
      "Namibia",
      "South Africa",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "Ryanvanhuyssteen",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Aspidelaps_lubricus_cropped.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Ryanvanhuyssteen (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Aspidelaps&species=lubricus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Aspidelaps_lubricus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Aspidelaps%20lubricus&searchType=species"
      }
    ]
  },
  {
    "id": "shield-nose-snake",
    "slug": "shield-nose-snake",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Shield-nose Snake",
    "scientific": "Aspidelaps scutatus",
    "rating": 3,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Shield-nosed elapid that digs in sandy soil; venom can cause pain and swelling.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southern Africa",
    "habitat": "Sandy savanna and scrub",
    "diet": "Rodents and lizards",
    "behavior": "Nocturnal and burrowing.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Shield-nosed elapid that digs in sandy soil; venom can cause pain and swelling.",
    "length": "0.4–0.7 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/33/Aspidelaps_scutatus_scutatus_457253869.jpg",
    "imageCredit": "Wikimedia / Marius Burger (CC0)",
    "countries": [
      "Angola",
      "Botswana",
      "Mozambique",
      "Namibia",
      "South Africa",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "Marius Burger",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Aspidelaps_scutatus_scutatus_457253869.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Marius Burger (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Aspidelaps&species=scutatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Aspidelaps_scutatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Aspidelaps%20scutatus&searchType=species"
      }
    ]
  },
  {
    "id": "desert-black-snake",
    "slug": "desert-black-snake",
    "continents": [
      "Africa",
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Desert Black Snake",
    "scientific": "Walterinnesia aegyptia",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Glossy black desert snake with potent neurotoxic venom.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Middle East and North Africa",
    "habitat": "Desert and rocky wadis",
    "diet": "Lizards, rodents and other snakes",
    "behavior": "Nocturnal and secretive.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Glossy black desert snake with potent neurotoxic venom.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/29/Black_snake_IMG.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Algeria",
      "Egypt",
      "Israel",
      "Jordan",
      "Libya",
      "Morocco",
      "Oman",
      "Saudi Arabia",
      "Tunisia",
      "United Arab Emirates",
      "Yemen"
    ],
    "imagePhotographer": "Kimo1211",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Black_snake_IMG.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Kimo1211 (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Walterinnesia&species=aegyptia"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Walterinnesia_aegyptia"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Walterinnesia%20aegyptia&searchType=species"
      }
    ]
  },
  {
    "id": "rinkhals",
    "slug": "rinkhals",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Rinkhals",
    "scientific": "Hemachatus haemachatus",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Cytotoxic"
    ],
    "note": "Spitting cobra relative that can spray venom and also plays dead.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Southern Africa",
    "habitat": "Grassland, wetlands and rocky hills",
    "diet": "Frogs, rodents and birds",
    "behavior": "Terrestrial; spits venom and feigns death.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Spitting cobra relative that can spray venom and also plays dead.",
    "length": "0.9–1.4 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/0d/Elapidae_-_Hemachatus_haemachatus.JPG",
    "imageCredit": "Wikimedia / Hectonichus (CC BY-SA 3.0)",
    "countries": [
      "Angola",
      "Botswana",
      "Mozambique",
      "Namibia",
      "South Africa",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "Hectonichus",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Elapidae_-_Hemachatus_haemachatus.JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Hectonichus (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hemachatus&species=haemachatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hemachatus_haemachatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hemachatus%20haemachatus&searchType=species"
      }
    ]
  },
  {
    "id": "angolan-garter-snake",
    "slug": "angolan-garter-snake",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Angolan Garter Snake",
    "scientific": "Elapsoidea semiannulata",
    "rating": 3,
    "venom": [
      "Neurotoxic"
    ],
    "note": "African garter snake with neurotoxic venom; bites can be serious.",
    "family": "Elapidae",
    "category": "Elapid",
    "region": "Central and Southern Africa",
    "habitat": "Savanna and woodland",
    "diet": "Lizards and frogs",
    "behavior": "Nocturnal and secretive.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "African garter snake with neurotoxic venom; bites can be serious.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/31/Elapsoidea_semiannulata_Map.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Angola",
      "Botswana",
      "Mozambique",
      "Namibia",
      "South Africa",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "Ubs6u!d-pongsakorn",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Elapsoidea_semiannulata_Map.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Ubs6u!d-pongsakorn (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Elapsoidea&species=semiannulata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Elapsoidea_semiannulata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Elapsoidea%20semiannulata&searchType=species"
      }
    ]
  },
  {
    "id": "olive-sea-snake",
    "slug": "olive-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Olive Sea Snake",
    "scientific": "Aipysurus laevis",
    "rating": 4,
    "venom": [
      "Myotoxic",
      "Neurotoxic"
    ],
    "note": "Olive sea snake of coral reefs; venom can damage muscle tissue.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indo-Pacific and northern Australia",
    "habitat": "Coral reefs and shallow tropical seas",
    "diet": "Fish and fish eggs",
    "behavior": "Swims among reefs; rarely comes ashore.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Olive sea snake of coral reefs; venom can damage muscle tissue.",
    "length": "1.0–1.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/90/Aipysurus_laevis.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Malaysia",
      "Papua New Guinea",
      "Philippines",
      "Thailand"
    ],
    "imagePhotographer": "Richard Ling",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Aipysurus_laevis.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Richard Ling (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Aipysurus&species=laevis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Aipysurus_laevis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Aipysurus%20laevis&searchType=species"
      }
    ]
  },
  {
    "id": "spine-tailed-sea-snake",
    "slug": "spine-tailed-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Spine-tailed Sea Snake",
    "scientific": "Aipysurus eydouxii",
    "rating": 3,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Sea snake that feeds almost entirely on fish eggs.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indo-Pacific",
    "habitat": "Shallow coastal waters and reefs",
    "diet": "Fish eggs",
    "behavior": "Swims slowly over reefs.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Sea snake that feeds almost entirely on fish eggs.",
    "length": "0.8–1.1 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/42/Aipysurus_eydouxii.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Malaysia",
      "Papua New Guinea",
      "Philippines",
      "Thailand"
    ],
    "imagePhotographer": "R. Soedirman",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Aipysurus_eydouxii.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Aipysurus_eydouxii.jpg",
    "mediaType": "illustration",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "R. Soedirman (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Aipysurus&species=eydouxii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Aipysurus_eydouxii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Aipysurus%20eydouxii&searchType=species"
      }
    ]
  },
  {
    "id": "elegant-sea-snake",
    "slug": "elegant-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Elegant Sea Snake",
    "scientific": "Hydrophis elegans",
    "rating": 4,
    "venom": [
      "Myotoxic",
      "Neurotoxic"
    ],
    "note": "Slender sea snake with muscle-damaging venom.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Northern Australia and New Guinea",
    "habitat": "Coastal waters and estuaries",
    "diet": "Fish and eels",
    "behavior": "Aquatic; hunts among seagrass.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Slender sea snake with muscle-damaging venom.",
    "length": "1.2–2.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/dc/Hydrophis_elegans_14681561_%28cropped%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "coenobita",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Hydrophis_elegans_14681561_(cropped).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "coenobita (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=elegans"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_elegans"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20elegans&searchType=species"
      }
    ]
  },
  {
    "id": "yellow-sea-snake",
    "slug": "yellow-sea-snake",
    "continents": [
      "Africa",
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Yellow Sea Snake",
    "scientific": "Hydrophis spiralis",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Myotoxic"
    ],
    "note": "Large yellow sea snake with potent venom.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indian Ocean and western Pacific",
    "habitat": "Coastal waters and reefs",
    "diet": "Fish",
    "behavior": "Aquatic; rarely seen ashore.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Large yellow sea snake with potent venom.",
    "length": "1.5–2.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/7a/Descriptiones_et_icones_amphibiorum_%2819276173624%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Madagascar",
      "Papua New Guinea",
      "Philippines",
      "South Africa"
    ],
    "imagePhotographer": "Wagler, Johann",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Descriptiones_et_icones_amphibiorum_(19276173624).jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Descriptiones_et_icones_amphibiorum_(19276173624).jpg",
    "mediaType": "illustration",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Wagler, Johann (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=spiralis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_spiralis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20spiralis&searchType=species"
      }
    ]
  },
  {
    "id": "annulated-sea-snake",
    "slug": "annulated-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Annulated Sea Snake",
    "scientific": "Hydrophis cyanocinctus",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Myotoxic"
    ],
    "note": "Banded sea snake of Asian coastal waters; venom can be dangerous.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indo-Pacific",
    "habitat": "Coastal waters, estuaries and reefs",
    "diet": "Fish and eels",
    "behavior": "Aquatic; hunts in shallow water.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Banded sea snake of Asian coastal waters; venom can be dangerous.",
    "length": "1.2–1.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/8b/Hydrophis_cyanocinctus_lores.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Malaysia",
      "Papua New Guinea",
      "Philippines",
      "Thailand"
    ],
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Hydrophis_cyanocinctus_lores.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Hydrophis_cyanocinctus_lores.jpg",
    "mediaType": "illustration",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Author not recorded in Wikimedia Commons metadata (Public domain); attribution via the file page: https://commons.wikimedia.org/wiki/File:Hydrophis_cyanocinctus_lores.jpg",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=cyanocinctus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_cyanocinctus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20cyanocinctus&searchType=species"
      }
    ],
    "altNames": [
      "Blue-banded Sea Snake"
    ]
  },
  {
    "id": "spine-bellied-sea-snake",
    "slug": "spine-bellied-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Spine-bellied Sea Snake",
    "scientific": "Hydrophis curtus",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Myotoxic"
    ],
    "note": "Common sea snake of the Indo-Pacific; venom can damage muscle.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indo-Pacific",
    "habitat": "Coastal waters and estuaries",
    "diet": "Fish",
    "behavior": "Aquatic; often caught in fishing nets.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Common sea snake of the Indo-Pacific; venom can damage muscle.",
    "length": "0.8–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Hydrophis_pelamido%C3%AFdes_-_1700-1880_-_Print_-_Iconographia_Zoologica_-_Special_Collections_University_of_Amsterdam_-_UBA01_IZ11800187.tif/lossless-page1-960px-Hydrophis_pelamido%C3%AFdes_-_1700-1880_-_Print_-_Iconographia_Zoologica_-_Special_Collections_University_of_Amsterdam_-_UBA01_IZ11800187.tif.png",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Malaysia",
      "Papua New Guinea",
      "Philippines",
      "Thailand"
    ],
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Hydrophis_pelamido%C3%AFdes_-_1700-1880_-_Print_-_Iconographia_Zoologica_-_Special_Collections_University_of_Amsterdam_-_UBA01_IZ11800187.tif",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Hydrophis_pelamido%C3%AFdes_-_1700-1880_-_Print_-_Iconographia_Zoologica_-_Special_Collections_University_of_Amsterdam_-_UBA01_IZ11800187.tif",
    "mediaType": "illustration",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Author not recorded in Wikimedia Commons metadata (Public domain); attribution via the file page: https://commons.wikimedia.org/wiki/File:Hydrophis_pelamido%C3%AFdes_-_1700-1880_-_Print_-_Iconographia_Zoologica_-_Special_Collections_University_of_Amsterdam_-_UBA01_IZ11800187.tif",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=curtus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_curtus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20curtus&searchType=species"
      }
    ]
  },
  {
    "id": "black-headed-sea-snake",
    "slug": "black-headed-sea-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Black-headed Sea Snake",
    "scientific": "Hydrophis atriceps",
    "rating": 3,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Small black-headed sea snake of Southeast Asian waters.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Southeast Asia",
    "habitat": "Shallow coastal waters",
    "diet": "Small fish",
    "behavior": "Aquatic and secretive.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Small black-headed sea snake of Southeast Asian waters.",
    "length": "0.6–0.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/473053148/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Rosario Douglas",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/473053148",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) Rosario Douglas, some rights reserved (CC BY), uploaded by Rosario Douglas",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=atriceps"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_atriceps"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20atriceps&searchType=species"
      }
    ]
  },
  {
    "id": "persian-gulf-sea-snake",
    "slug": "persian-gulf-sea-snake",
    "continents": [
      "Africa",
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Persian Gulf Sea Snake",
    "scientific": "Hydrophis lapemoides",
    "rating": 3,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Sea snake of the Persian Gulf and northern Indian Ocean.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Persian Gulf and Indian Ocean",
    "habitat": "Shallow coastal waters",
    "diet": "Fish",
    "behavior": "Aquatic; rarely comes ashore.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Sea snake of the Persian Gulf and northern Indian Ocean.",
    "length": "0.8–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a8/Persian_Gulf_Sea_Snake_imported_from_iNaturalist_photo_343059922_on_18_February_2024.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Madagascar",
      "South Africa"
    ],
    "imagePhotographer": "(c) Анна Митрошенкова, some rights reserved (CC BY)",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Persian_Gulf_Sea_Snake_imported_from_iNaturalist_photo_343059922_on_18_February_2024.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) Анна Митрошенкова, some rights reserved (CC BY) (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=lapemoides"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_lapemoides"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20lapemoides&searchType=species"
      }
    ]
  },
  {
    "id": "stokess-sea-snake",
    "slug": "stokess-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Stokes's Sea Snake",
    "scientific": "Hydrophis stokesii",
    "rating": 4,
    "venom": [
      "Myotoxic",
      "Neurotoxic"
    ],
    "note": "Heavy-bodied sea snake; venom can cause muscle damage.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indo-Pacific",
    "habitat": "Coastal waters and reefs",
    "diet": "Fish",
    "behavior": "Aquatic; slow swimmer.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Heavy-bodied sea snake; venom can cause muscle damage.",
    "length": "1.0–1.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/ef/Hydrophis_stokesii_in_Australia_409208071.jpg",
    "imageCredit": "Wikimedia / Hugo Innes (CC BY 4.0)",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Malaysia",
      "Papua New Guinea",
      "Philippines",
      "Thailand"
    ],
    "imagePhotographer": "Hugo Innes",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Hydrophis_stokesii_in_Australia_409208071.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Hugo Innes (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=stokesii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_stokesii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20stokesii&searchType=species"
      }
    ]
  },
  {
    "id": "blue-lipped-sea-krait",
    "slug": "blue-lipped-sea-krait",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Blue-lipped Sea Krait",
    "scientific": "Laticauda laticaudata",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Amphibious sea krait that returns to land to lay eggs.",
    "family": "Elapidae",
    "category": "Sea krait",
    "region": "Indo-Pacific",
    "habitat": "Coral reefs and rocky shores",
    "diet": "Eels and small fish",
    "behavior": "Amphibious; hunts at sea, rests ashore.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Amphibious sea krait that returns to land to lay eggs.",
    "length": "0.9–1.3 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/61419122/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Malaysia",
      "Papua New Guinea",
      "Philippines",
      "Thailand"
    ],
    "imagePhotographer": "Joey Santore",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/61419122",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) Joey Santore, some rights reserved (CC BY), uploaded by Joey Santore",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Laticauda&species=laticaudata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Laticauda_laticaudata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Laticauda%20laticaudata&searchType=species"
      }
    ]
  },
  {
    "id": "banded-sea-krait",
    "slug": "banded-sea-krait",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Banded Sea Krait",
    "scientific": "Laticauda colubrina",
    "rating": 4,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Striking blue-banded sea krait; venom is highly neurotoxic.",
    "family": "Elapidae",
    "category": "Sea krait",
    "region": "Indo-Pacific",
    "habitat": "Coral reefs and island shores",
    "diet": "Eels",
    "behavior": "Amphibious; hunts eels in reef crevices.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Striking blue-banded sea krait; venom is highly neurotoxic.",
    "length": "1.0–1.4 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a3/Serpiente_marina_de_hocico_ancho_%28Laticauda_colubrina%29%2C_Anilao%2C_Filipinas%2C_2023-08-23%2C_DD_06.jpg",
    "imageCredit": "Wikimedia / Diego Delso (CC BY-SA 4.0)",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Malaysia",
      "Papua New Guinea",
      "Philippines",
      "Thailand"
    ],
    "imagePhotographer": "Diego Delso",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Serpiente_marina_de_hocico_ancho_(Laticauda_colubrina),_Anilao,_Filipinas,_2023-08-23,_DD_06.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Diego Delso (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Laticauda&species=colubrina"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Laticauda_colubrina"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Laticauda%20colubrina&searchType=species"
      }
    ],
    "altNames": [
      "Yellow-lipped Sea Krait"
    ]
  },
  {
    "id": "new-caledonian-sea-krait",
    "slug": "new-caledonian-sea-krait",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "New Caledonian Sea Krait",
    "scientific": "Laticauda saintgironsi",
    "rating": 3,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Sea krait found around New Caledonia; neurotoxic venom.",
    "family": "Elapidae",
    "category": "Sea krait",
    "region": "New Caledonia",
    "habitat": "Coral reefs and rocky shores",
    "diet": "Eels and small fish",
    "behavior": "Amphibious; comes ashore to rest.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Sea krait found around New Caledonia; neurotoxic venom.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/df/Laticauda_saintgironsi_33602813.jpg",
    "imageCredit": "Wikimedia / Lennart Hudel (CC BY 4.0)",
    "countries": [
      "New Caledonia"
    ],
    "imagePhotographer": "Lennart Hudel",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Laticauda_saintgironsi_33602813.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Lennart Hudel (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Laticauda&species=saintgironsi"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Laticauda_saintgironsi"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Laticauda%20saintgironsi&searchType=species"
      }
    ]
  },
  {
    "id": "turtle-headed-sea-snake",
    "slug": "turtle-headed-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Turtle-headed Sea Snake",
    "scientific": "Emydocephalus annulatus",
    "rating": 1,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Harmless-looking sea snake that feeds only on fish eggs.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indo-Pacific",
    "habitat": "Coral reefs and lagoons",
    "diet": "Fish eggs",
    "behavior": "Swims slowly over reefs.",
    "status": "Mildly venomous",
    "ratingLabel": "Low / poorly characterized effects",
    "profile": "Harmless-looking sea snake that feeds only on fish eggs.",
    "length": "0.6–0.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/21/Emydocephalus_annulatus.png",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Malaysia",
      "Papua New Guinea",
      "Philippines",
      "Thailand"
    ],
    "imagePhotographer": "IG: divecycle",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Emydocephalus_annulatus.png",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "IG: divecycle (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Emydocephalus&species=annulatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Emydocephalus_annulatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Emydocephalus%20annulatus&searchType=species"
      }
    ]
  },
  {
    "id": "asp-viper",
    "slug": "asp-viper",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Asp Viper",
    "scientific": "Vipera aspis",
    "rating": 3,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "European viper; bites can cause serious local swelling and pain.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southern and Western Europe",
    "habitat": "Rocky hills, woodland edges and farmland",
    "diet": "Rodents, lizards and birds",
    "behavior": "Terrestrial; basks in the sun.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "European viper; bites can cause serious local swelling and pain.",
    "length": "0.5–0.7 m",
    "activity": "Diurnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/30/Asp_Viper_%28Vipera_aspis%29_female_%28found_by_Jean_NICOLAS%29_%2835565228091%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Portugal",
      "Spain",
      "United Kingdom"
    ],
    "imagePhotographer": "Bernard DUPONT from FRANCE",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Asp_Viper_(Vipera_aspis)_female_(found_by_Jean_NICOLAS)_(35565228091).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Bernard DUPONT from FRANCE (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Vipera&species=aspis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Vipera_aspis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Vipera%20aspis&searchType=species"
      }
    ]
  },
  {
    "id": "nose-horned-viper",
    "slug": "nose-horned-viper",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Nose-horned Viper",
    "scientific": "Vipera ammodytes",
    "rating": 4,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Horned viper of southern Europe; venom can cause severe local damage.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southeast Europe",
    "habitat": "Rocky slopes, scrub and dry hills",
    "diet": "Rodents, birds and lizards",
    "behavior": "Terrestrial; ambushes prey.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Horned viper of southern Europe; venom can cause severe local damage.",
    "length": "0.6–0.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/35/Vipera-ammodytes-ruffoi-weiblich.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Portugal",
      "Spain",
      "United Kingdom"
    ],
    "imagePhotographer": "Holger Krisp",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Vipera-ammodytes-ruffoi-weiblich.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Holger Krisp (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Vipera&species=ammodytes"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Vipera_ammodytes"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Vipera%20ammodytes&searchType=species"
      }
    ]
  },
  {
    "id": "meadow-viper",
    "slug": "meadow-viper",
    "continents": [
      "Asia",
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Meadow Viper",
    "scientific": "Vipera ursinii",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Small meadow viper of Europe and Central Asia; bites are painful but rarely severe.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Europe and Central Asia",
    "habitat": "Grassland, steppe and mountain meadows",
    "diet": "Lizards, grasshoppers and rodents",
    "behavior": "Terrestrial; basks by day.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Small meadow viper of Europe and Central Asia; bites are painful but rarely severe.",
    "length": "0.4–0.6 m",
    "activity": "Diurnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/ae/Benny_Trapp_Vipera_ursinii.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Afghanistan",
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Kazakhstan",
      "Kyrgyzstan",
      "Portugal",
      "Spain",
      "Tajikistan",
      "Turkmenistan",
      "United Kingdom",
      "Uzbekistan"
    ],
    "imagePhotographer": "Benny Trapp",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Benny_Trapp_Vipera_ursinii.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Benny Trapp (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Vipera&species=ursinii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Vipera_ursinii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Vipera%20ursinii&searchType=species"
      }
    ]
  },
  {
    "id": "latastes-viper",
    "slug": "latastes-viper",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Lataste's Viper",
    "scientific": "Vipera latastei",
    "rating": 3,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Iberian viper with an upturned snout; venom can cause serious swelling.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Iberian Peninsula and Northwest Africa",
    "habitat": "Rocky scrub, woodland and dry hills",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; mostly nocturnal in summer.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Iberian viper with an upturned snout; venom can cause serious swelling.",
    "length": "0.5–0.7 m",
    "activity": "Crepuscular",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d0/Vivora_de_mijas.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cameroon",
      "Ghana",
      "Kenya",
      "Nigeria",
      "South Africa",
      "Tanzania"
    ],
    "imagePhotographer": "Elguerreroalex",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Vivora_de_mijas.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Elguerreroalex (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Vipera&species=latastei"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Vipera_latastei"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Vipera%20latastei&searchType=species"
      }
    ],
    "altNames": [
      "Snub-nosed Viper"
    ]
  },
  {
    "id": "seoanes-viper",
    "slug": "seoanes-viper",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Seoane's Viper",
    "scientific": "Vipera seoanei",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Viper of northern Spain and Portugal; venom can cause local damage.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Northern Spain, Portugal and Southwest France",
    "habitat": "Heathland, forest edges and rocky hills",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; basks by day.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Viper of northern Spain and Portugal; venom can cause local damage.",
    "length": "0.5–0.7 m",
    "activity": "Diurnal",
    "conservation": "Near Threatened",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/1c/BennyTrapp_Vipera_seoanei_Nordiberische_Kreuzotter_Pyren%C3%A4en_Grenzgebiet_Frankreich_Spanien.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "France",
      "Portugal",
      "Spain"
    ],
    "imagePhotographer": "Benny Trapp",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:BennyTrapp_Vipera_seoanei_Nordiberische_Kreuzotter_Pyren%C3%A4en_Grenzgebiet_Frankreich_Spanien.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Benny Trapp (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Vipera&species=seoanei"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Vipera_seoanei"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Vipera%20seoanei&searchType=species"
      }
    ]
  },
  {
    "id": "caucasus-viper",
    "slug": "caucasus-viper",
    "continents": [
      "Asia",
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Caucasus Viper",
    "scientific": "Vipera kaznakovi",
    "rating": 4,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Colourful viper of the Caucasus; venom can cause serious effects.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Caucasus",
    "habitat": "Montane forest and alpine meadows",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; basks on rocks.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Colourful viper of the Caucasus; venom can cause serious effects.",
    "length": "0.5–0.7 m",
    "activity": "Diurnal",
    "conservation": "Endangered",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/22/Vipera_kaznakovi_%285%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Armenia",
      "Georgia",
      "Russia",
      "Turkey"
    ],
    "imagePhotographer": "TimVickers",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Vipera_kaznakovi_(5).jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Vipera_kaznakovi_(5).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "TimVickers (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Vipera&species=kaznakovi"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Vipera_kaznakovi"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Vipera%20kaznakovi&searchType=species"
      }
    ],
    "altNames": [
      "Kaznakov's Viper"
    ]
  },
  {
    "id": "steppe-viper",
    "slug": "steppe-viper",
    "continents": [
      "Asia",
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Steppe Viper",
    "scientific": "Vipera renardi",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Steppe viper of Eastern Europe and Central Asia.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Eastern Europe and Central Asia",
    "habitat": "Steppe and dry grassland",
    "diet": "Lizards and rodents",
    "behavior": "Terrestrial; basks by day.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Steppe viper of Eastern Europe and Central Asia.",
    "length": "0.4–0.6 m",
    "activity": "Diurnal",
    "conservation": "Near Threatened",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d0/Viper2.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Afghanistan",
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Kazakhstan",
      "Kyrgyzstan",
      "Portugal",
      "Spain",
      "Tajikistan",
      "Turkmenistan",
      "United Kingdom",
      "Uzbekistan"
    ],
    "imagePhotographer": "Chasovskikh",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Viper2.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Chasovskikh (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Vipera&species=renardi"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Vipera_renardi"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Vipera%20renardi&searchType=species"
      }
    ]
  },
  {
    "id": "levantine-viper",
    "slug": "levantine-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Levantine Viper",
    "scientific": "Macrovipera lebetinus",
    "rating": 4,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Large viper of the Middle East; bites can cause severe tissue damage.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Middle East and Central Asia",
    "habitat": "Rocky hills, scrub and farmland",
    "diet": "Rodents, birds and lizards",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Large viper of the Middle East; bites can cause severe tissue damage.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d2/Macrovipera_lebetina_obtusa03.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Afghanistan",
      "Israel",
      "Jordan",
      "Kazakhstan",
      "Kyrgyzstan",
      "Oman",
      "Saudi Arabia",
      "Tajikistan",
      "Turkmenistan",
      "United Arab Emirates",
      "Uzbekistan",
      "Yemen"
    ],
    "imagePhotographer": "Václav Gvoždík",
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Macrovipera_lebetina_obtusa03.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Václav Gvoždík (CC BY-SA 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Macrovipera&species=lebetinus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Macrovipera_lebetinus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Macrovipera%20lebetinus&searchType=species"
      }
    ],
    "altNames": [
      "Blunt-nosed Viper"
    ]
  },
  {
    "id": "milos-viper",
    "slug": "milos-viper",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category); GBIF Backbone",
    "verifiedAt": "2026-12-02",
    "name": "Milos Viper",
    "scientific": "Macrovipera schweizeri",
    "rating": 4,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Rare viper found only on a few Greek islands.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Greece (Cyclades)",
    "habitat": "Rocky scrub and dry stone walls",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial; basks on rocks.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Rare viper found only on a few Greek islands.",
    "length": "0.6–0.9 m",
    "activity": "Diurnal",
    "conservation": "Endangered",
    "countries": [
      "Greece"
    ],
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/30/Benny_Trapp_Macrovipera_schweizeri.jpg",
    "imageCredit": "Wikimedia",
    "imagePhotographer": "Benny Trapp",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Benny_Trapp_Macrovipera_schweizeri.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Benny Trapp (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Macrovipera&species=schweizeri"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Macrovipera_schweizeri"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Macrovipera%20schweizeri&searchType=species"
      }
    ]
  },
  {
    "id": "ottoman-viper",
    "slug": "ottoman-viper",
    "continents": [
      "Asia",
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Ottoman Viper",
    "scientific": "Montivipera xanthina",
    "rating": 4,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Large mountain viper of Turkey and Greece.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Turkey and Greece",
    "habitat": "Rocky mountains and scrub",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Large mountain viper of Turkey and Greece.",
    "length": "0.8–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/45/Benny_Trapp_Montivipera_xanthina.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Greece",
      "Turkey"
    ],
    "imagePhotographer": "Benny Trapp",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Benny_Trapp_Montivipera_xanthina.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Benny Trapp (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Montivipera&species=xanthina"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Montivipera_xanthina"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Montivipera%20xanthina&searchType=species"
      }
    ]
  },
  {
    "id": "moorish-viper",
    "slug": "moorish-viper",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Moorish Viper",
    "scientific": "Daboia mauritanica",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "North African viper; venom can cause serious bleeding and tissue damage.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "North Africa",
    "habitat": "Rocky hills, scrub and farmland",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "North African viper; venom can cause serious bleeding and tissue damage.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Near Threatened",
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/8d/Daboia_mauritanica_12886139.jpg",
    "imageCredit": "Wikimedia / Julien Renoult (CC BY 4.0)",
    "countries": [
      "Algeria",
      "Egypt",
      "Libya",
      "Morocco",
      "Tunisia"
    ],
    "imagePhotographer": "Julien Renoult",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Daboia_mauritanica_12886139.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Julien Renoult (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Daboia&species=mauritanica"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Daboia_mauritanica"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Daboia%20mauritanica&searchType=species"
      }
    ]
  },
  {
    "id": "palestine-viper",
    "slug": "palestine-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Palestine Viper",
    "scientific": "Daboia palaestinae",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Viper of the Levant; a common cause of serious bites in the region.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Levant",
    "habitat": "Rocky hills, scrub and farmland",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial; active at night in summer.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Viper of the Levant; a common cause of serious bites in the region.",
    "length": "0.8–1.3 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b3/Vipera_palaestina.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Israel",
      "Palestine"
    ],
    "imagePhotographer": "Guy Haimovitch",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Vipera_palaestina.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Guy Haimovitch (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Daboia&species=palaestinae"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Daboia_palaestinae"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Daboia%20palaestinae&searchType=species"
      }
    ]
  },
  {
    "id": "eastern-russells-viper",
    "slug": "eastern-russells-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Eastern Russell's Viper",
    "scientific": "Daboia siamensis",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Procoagulant"
    ],
    "note": "Southeast Asian Russell's viper; venom can cause bleeding and kidney damage.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southeast Asia",
    "habitat": "Grassland, farmland and forest edges",
    "diet": "Rodents",
    "behavior": "Terrestrial; often near rice fields.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Southeast Asian Russell's viper; venom can cause bleeding and kidney damage.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/59/Daboia-siamensis-siamese-russells-viper-thailand.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Tontanthailand",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Daboia-siamensis-siamese-russells-viper-thailand.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Tontanthailand (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Daboia&species=siamensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Daboia_siamensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Daboia%20siamensis&searchType=species"
      }
    ],
    "altNames": [
      "Siamese Russell's Viper"
    ]
  },
  {
    "id": "west-african-saw-scaled-viper",
    "slug": "west-african-saw-scaled-viper",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "West African Saw-scaled Viper",
    "scientific": "Echis ocellatus",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Procoagulant"
    ],
    "note": "Small but very dangerous West African viper; bites can cause severe bleeding.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "West Africa",
    "habitat": "Savanna and farmland",
    "diet": "Rodents, lizards and frogs",
    "behavior": "Terrestrial; makes a rasping warning sound.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Small but very dangerous West African viper; bites can cause severe bleeding.",
    "length": "0.4–0.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/26/Echis_ocellatus.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cameroon",
      "Ghana",
      "Nigeria"
    ],
    "imagePhotographer": "Peter Alfrey",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Echis_ocellatus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Peter Alfrey (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Echis&species=ocellatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Echis_ocellatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Echis%20ocellatus&searchType=species"
      }
    ]
  },
  {
    "id": "egyptian-saw-scaled-viper",
    "slug": "egyptian-saw-scaled-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Egyptian Saw-scaled Viper",
    "scientific": "Echis pyramidum",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Procoagulant"
    ],
    "note": "Saw-scaled viper of Northeast Africa and Arabia.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Northeast Africa and Arabian Peninsula",
    "habitat": "Desert, scrub and rocky areas",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; rasps its scales when threatened.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Saw-scaled viper of Northeast Africa and Arabia.",
    "length": "0.4–0.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/43/Echis_pyramidum-4.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Oman",
      "Saudi Arabia",
      "United Arab Emirates",
      "Yemen"
    ],
    "imagePhotographer": "TimVickers",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Echis_pyramidum-4.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Echis_pyramidum-4.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "TimVickers (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Echis&species=pyramidum"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Echis_pyramidum"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Echis%20pyramidum&searchType=species"
      }
    ]
  },
  {
    "id": "white-bellied-saw-scaled-viper",
    "slug": "white-bellied-saw-scaled-viper",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "White-bellied Saw-scaled Viper",
    "scientific": "Echis leucogaster",
    "rating": 4,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Saw-scaled viper of the western Sahel.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "West Africa",
    "habitat": "Dry savanna and semi-desert",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; nocturnal in hot weather.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Saw-scaled viper of the western Sahel.",
    "length": "0.4–0.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/48/Echis_leucogaster.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cameroon",
      "Ghana",
      "Nigeria"
    ],
    "imagePhotographer": "B. P. White",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Echis_leucogaster.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "B. P. White (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Echis&species=leucogaster"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Echis_leucogaster"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Echis%20leucogaster&searchType=species"
      }
    ]
  },
  {
    "id": "painted-saw-scaled-viper",
    "slug": "painted-saw-scaled-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Painted Saw-scaled Viper",
    "scientific": "Echis coloratus",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Procoagulant"
    ],
    "note": "Colourful saw-scaled viper of the Middle East.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Middle East",
    "habitat": "Rocky desert and wadis",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; rasps scales as a warning.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Colourful saw-scaled viper of the Middle East.",
    "length": "0.4–0.7 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/08/%D7%90%D7%A4%D7%A2%D7%94_%D7%9E%D7%92%D7%95%D7%95%D7%9F-2.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Israel",
      "Jordan",
      "Oman",
      "Saudi Arabia",
      "United Arab Emirates",
      "Yemen"
    ],
    "imagePhotographer": "דוד דוד.. Original uploader was Androctonus at he.wikipedia",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:%D7%90%D7%A4%D7%A2%D7%94_%D7%9E%D7%92%D7%95%D7%95%D7%9F-2.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "דוד דוד.. Original uploader was Androctonus at he.wikipedia (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Echis&species=coloratus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Echis_coloratus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Echis%20coloratus&searchType=species"
      }
    ]
  },
  {
    "id": "rhinoceros-viper",
    "slug": "rhinoceros-viper",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Rhinoceros Viper",
    "scientific": "Bitis nasicornis",
    "rating": 4,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Brightly patterned forest viper with horn-like nose scales.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Central and West Africa",
    "habitat": "Rainforest and swamps",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Brightly patterned forest viper with horn-like nose scales.",
    "length": "0.7–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/25/Bitis_nasicornis_Nashornviper_%28cropped%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cameroon",
      "DR Congo",
      "Ghana",
      "Nigeria"
    ],
    "imagePhotographer": "Holger Krisp",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bitis_nasicornis_Nashornviper_(cropped).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Holger Krisp (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bitis&species=nasicornis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bitis_nasicornis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bitis%20nasicornis&searchType=species"
      }
    ]
  },
  {
    "id": "west-african-gaboon-viper",
    "slug": "west-african-gaboon-viper",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "West African Gaboon Viper",
    "scientific": "Bitis rhinoceros",
    "rating": 5,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Huge forest viper with the longest fangs of any snake.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "West Africa",
    "habitat": "Rainforest and forest floor",
    "diet": "Rodents and birds",
    "behavior": "Ambush hunter; lies camouflaged in leaves.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Huge forest viper with the longest fangs of any snake.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d6/Viperidae_-_Bitis_gabonica_rhinoceros.JPG",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cameroon",
      "Ghana",
      "Nigeria"
    ],
    "imagePhotographer": "Hectonichus",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Viperidae_-_Bitis_gabonica_rhinoceros.JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Hectonichus (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bitis&species=rhinoceros"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bitis_rhinoceros"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bitis%20rhinoceros&searchType=species"
      }
    ]
  },
  {
    "id": "ethiopian-mountain-adder",
    "slug": "ethiopian-mountain-adder",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Ethiopian Mountain Adder",
    "scientific": "Bitis parviocula",
    "rating": 4,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Rare mountain adder found only in Ethiopia.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Ethiopia",
    "habitat": "Highland forest and moorland",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; basks on rocks.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Rare mountain adder found only in Ethiopia.",
    "length": "0.5–0.8 m",
    "activity": "Diurnal",
    "conservation": "Endangered",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c5/Viperidae_-_Bitis_parviocula.JPG",
    "imageCredit": "Wikimedia",
    "countries": [
      "Ethiopia"
    ],
    "imagePhotographer": "Hectonichus",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Viperidae_-_Bitis_parviocula.JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Hectonichus (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bitis&species=parviocula"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bitis_parviocula"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bitis%20parviocula&searchType=species"
      }
    ]
  },
  {
    "id": "berg-adder",
    "slug": "berg-adder",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Berg Adder",
    "scientific": "Bitis atropos",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Mountain adder of southern Africa; venom can cause serious local damage.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southern Africa",
    "habitat": "Mountain grassland and rocky slopes",
    "diet": "Lizards and rodents",
    "behavior": "Terrestrial; basks by day.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Mountain adder of southern Africa; venom can cause serious local damage.",
    "length": "0.3–0.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/64/Bitis_atropos_87940987.jpg",
    "imageCredit": "Wikimedia / Marius Burger (CC0)",
    "countries": [
      "Angola",
      "Botswana",
      "Mozambique",
      "Namibia",
      "South Africa",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "Marius Burger",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bitis_atropos_87940987.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Marius Burger (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bitis&species=atropos"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bitis_atropos"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bitis%20atropos&searchType=species"
      }
    ]
  },
  {
    "id": "horned-adder",
    "slug": "horned-adder",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Horned Adder",
    "scientific": "Bitis caudalis",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Small desert adder with a horn over each eye.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southern Africa",
    "habitat": "Desert and sandy scrub",
    "diet": "Lizards and rodents",
    "behavior": "Terrestrial; sidewinds across sand.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Small desert adder with a horn over each eye.",
    "length": "0.3–0.5 m",
    "activity": "Crepuscular",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/766722377/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Angola",
      "Botswana",
      "Mozambique",
      "Namibia",
      "South Africa",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "teddy29",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/766722377",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) teddy29, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bitis&species=caudalis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bitis_caudalis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bitis%20caudalis&searchType=species"
      }
    ]
  },
  {
    "id": "many-horned-adder",
    "slug": "many-horned-adder",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Many-horned Adder",
    "scientific": "Bitis cornuta",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Adder of rocky southern Africa with several small horns.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southern Africa",
    "habitat": "Rocky hills and scrub",
    "diet": "Lizards and rodents",
    "behavior": "Terrestrial; basks on rocks.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Adder of rocky southern Africa with several small horns.",
    "length": "0.3–0.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/609876062/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Angola",
      "Botswana",
      "Mozambique",
      "Namibia",
      "South Africa",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "marcus_t",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://www.inaturalist.org/photos/609876062",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "marcus_t (CC0) — via iNaturalist",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bitis&species=cornuta"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bitis_cornuta"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bitis%20cornuta&searchType=species"
      }
    ]
  },
  {
    "id": "peringueys-adder",
    "slug": "peringueys-adder",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Peringuey's Adder",
    "scientific": "Bitis peringueyi",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Tiny Namib desert adder that sidewinds across dunes.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Namibia",
    "habitat": "Namib Desert dunes",
    "diet": "Lizards",
    "behavior": "Sidewinds across sand; buries itself.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Tiny Namib desert adder that sidewinds across dunes.",
    "length": "0.2–0.3 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/0f/Namibian_Sidewinder_Bitis_peringueyi.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Namibia"
    ],
    "imagePhotographer": "Jay Iwasaki",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Namibian_Sidewinder_Bitis_peringueyi.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Jay Iwasaki (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bitis&species=peringueyi"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bitis_peringueyi"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bitis%20peringueyi&searchType=species"
      }
    ]
  },
  {
    "id": "green-bush-viper",
    "slug": "green-bush-viper",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Green Bush Viper",
    "scientific": "Atheris squamigera",
    "rating": 3,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Green tree viper of African rainforests; venom can cause serious swelling.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Central Africa",
    "habitat": "Rainforest canopy",
    "diet": "Frogs, lizards and birds",
    "behavior": "Arboreal; ambushes prey from branches.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Green tree viper of African rainforests; venom can cause serious swelling.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/cd/Variable_bush_viper.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Angola",
      "Cameroon",
      "DR Congo"
    ],
    "imagePhotographer": "LA Dawson",
    "imageLicense": "CC BY 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Variable_bush_viper.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "LA Dawson (CC BY 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Atheris&species=squamigera"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Atheris_squamigera"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Atheris%20squamigera&searchType=species"
      }
    ]
  },
  {
    "id": "hairy-bush-viper",
    "slug": "hairy-bush-viper",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Hairy Bush Viper",
    "scientific": "Atheris hispida",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Spiky-scaled bush viper of Central African forests.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Central Africa",
    "habitat": "Rainforest",
    "diet": "Frogs and lizards",
    "behavior": "Arboreal; rests on branches.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Spiky-scaled bush viper of Central African forests.",
    "length": "0.5–0.7 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/5a/Atheris_hispida.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Angola",
      "Cameroon",
      "DR Congo"
    ],
    "imagePhotographer": "Bree Mc, soulsurvivor08 at flickr.com",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Atheris_hispida.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Bree Mc, soulsurvivor08 at flickr.com (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Atheris&species=hispida"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Atheris_hispida"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Atheris%20hispida&searchType=species"
      }
    ]
  },
  {
    "id": "great-lakes-bush-viper",
    "slug": "great-lakes-bush-viper",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Great Lakes Bush Viper",
    "scientific": "Atheris nitschei",
    "rating": 3,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Bush viper of the African Great Lakes highlands.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "East and Central Africa",
    "habitat": "Montane forest and bamboo",
    "diet": "Frogs and rodents",
    "behavior": "Arboreal; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Bush viper of the African Great Lakes highlands.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/e2/Atheris_nitschei.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Angola",
      "Cameroon",
      "DR Congo"
    ],
    "imagePhotographer": "Esquilo",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Atheris_nitschei.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Esquilo (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Atheris&species=nitschei"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Atheris_nitschei"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Atheris%20nitschei&searchType=species"
      }
    ]
  },
  {
    "id": "western-bush-viper",
    "slug": "western-bush-viper",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Western Bush Viper",
    "scientific": "Atheris chlorechis",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Green bush viper of West African rainforests.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "West Africa",
    "habitat": "Rainforest",
    "diet": "Frogs and lizards",
    "behavior": "Arboreal; rests in trees.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Green bush viper of West African rainforests.",
    "length": "0.5–0.7 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d2/Atheris_chlorechis.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cameroon",
      "Ghana",
      "Nigeria"
    ],
    "imagePhotographer": "The original uploader was Dawson at English Wikipedia.",
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Atheris_chlorechis.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "The original uploader was Dawson at English Wikipedia. (CC BY-SA 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Atheris&species=chlorechis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Atheris_chlorechis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Atheris%20chlorechis&searchType=species"
      }
    ]
  },
  {
    "id": "jararaca",
    "slug": "jararaca",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Jararaca",
    "scientific": "Bothrops jararaca",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Common lancehead of Brazil; venom can cause severe bleeding.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Brazil and South America",
    "habitat": "Atlantic forest and farmland",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Common lancehead of Brazil; venom can cause severe bleeding.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/e8/Bothrops_jararaca.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Leandro Avelar",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bothrops_jararaca.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Leandro Avelar (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothrops&species=jararaca"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothrops_jararaca"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothrops%20jararaca&searchType=species"
      }
    ]
  },
  {
    "id": "jararacussu",
    "slug": "jararacussu",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Jararacussu",
    "scientific": "Bothrops jararacussu",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Large Brazilian lancehead with very potent venom.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "South America",
    "habitat": "Atlantic forest and wetlands",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Large Brazilian lancehead with very potent venom.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/0d/Img_3080-1440x959.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Wanderbio",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Img_3080-1440x959.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Img_3080-1440x959.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Wanderbio (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothrops&species=jararacussu"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothrops_jararacussu"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothrops%20jararacussu&searchType=species"
      }
    ]
  },
  {
    "id": "urutu",
    "slug": "urutu",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Urutu",
    "scientific": "Bothrops alternatus",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Crossed pit viper of southern South America.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "South America",
    "habitat": "Grassland, wetlands and farmland",
    "diet": "Rodents",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Crossed pit viper of southern South America.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/9e/Urut%C3%BA-cruzeiro_%28Bothrops_alternatus%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Gionorossi",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Urut%C3%BA-cruzeiro_(Bothrops_alternatus).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Gionorossi (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothrops&species=alternatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothrops_alternatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothrops%20alternatus&searchType=species"
      }
    ]
  },
  {
    "id": "common-lancehead",
    "slug": "common-lancehead",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Common Lancehead",
    "scientific": "Bothrops atrox",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Widespread Amazonian lancehead; a leading cause of snakebite in the Amazon.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "South America",
    "habitat": "Rainforest and farmland",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Widespread Amazonian lancehead; a leading cause of snakebite in the Amazon.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b9/Bothrops_atrox_113840233.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Darío De la Fuente",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bothrops_atrox_113840233.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Darío De la Fuente (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothrops&species=atrox"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothrops_atrox"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothrops%20atrox&searchType=species"
      }
    ]
  },
  {
    "id": "brazilian-lancehead",
    "slug": "brazilian-lancehead",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Brazilian Lancehead",
    "scientific": "Bothrops moojeni",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Lancehead of central Brazil; venom can cause severe bleeding.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Brazil",
    "habitat": "Cerrado savanna and wetlands",
    "diet": "Rodents",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Lancehead of central Brazil; venom can cause severe bleeding.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/9e/BrazilianLancehead.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Brazil"
    ],
    "imagePhotographer": "(Greg Hume)",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:BrazilianLancehead.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(Greg Hume) (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothrops&species=moojeni"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothrops_moojeni"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothrops%20moojeni&searchType=species"
      }
    ]
  },
  {
    "id": "neuwieds-lancehead",
    "slug": "neuwieds-lancehead",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Neuwied's Lancehead",
    "scientific": "Bothrops neuwiedi",
    "rating": 4,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Lancehead of southern South America; venom affects blood clotting.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "South America",
    "habitat": "Grassland and open woodland",
    "diet": "Rodents",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Lancehead of southern South America; venom affects blood clotting.",
    "length": "0.7–1.1 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/ce/Bothropoides_neuwiedi_-_Jardim_Zool%C3%B3gico_de_Bras%C3%ADlia_-_DSC09973.JPG",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Daderot",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bothropoides_neuwiedi_-_Jardim_Zool%C3%B3gico_de_Bras%C3%ADlia_-_DSC09973.JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Daderot (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothrops&species=neuwiedi"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothrops_neuwiedi"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothrops%20neuwiedi&searchType=species"
      }
    ]
  },
  {
    "id": "two-striped-forest-pit-viper",
    "slug": "two-striped-forest-pit-viper",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Two-striped Forest Pit Viper",
    "scientific": "Bothrops bilineatus",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Slender green forest pit viper of the Amazon.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Amazon Basin",
    "habitat": "Rainforest canopy",
    "diet": "Frogs, lizards and birds",
    "behavior": "Arboreal; ambushes prey.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Slender green forest pit viper of the Amazon.",
    "length": "0.7–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/90/Bothrops_Bilineatus.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "Peru",
      "Venezuela"
    ],
    "imagePhotographer": "Santiagoper",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bothrops_Bilineatus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Santiagoper (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothrops&species=bilineatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothrops_bilineatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothrops%20bilineatus&searchType=species"
      }
    ]
  },
  {
    "id": "speckled-forest-pit-viper",
    "slug": "speckled-forest-pit-viper",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Speckled Forest Pit Viper",
    "scientific": "Bothrops taeniatus",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Forest pit viper of the Amazon canopy.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Amazon Basin",
    "habitat": "Rainforest",
    "diet": "Frogs and lizards",
    "behavior": "Arboreal; rests on branches.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Forest pit viper of the Amazon canopy.",
    "length": "0.7–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/13/Bothriopsis_taeniata_%283%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "Peru",
      "Venezuela"
    ],
    "imagePhotographer": "TimVickers",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Bothriopsis_taeniata_(3).jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bothriopsis_taeniata_(3).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "TimVickers (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothrops&species=taeniatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothrops_taeniatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothrops%20taeniatus&searchType=species"
      }
    ]
  },
  {
    "id": "eyelash-viper",
    "slug": "eyelash-viper",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Eyelash Viper",
    "scientific": "Bothriechis schlegelii",
    "rating": 3,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Small, colourful palm pit viper with spiky scales above its eyes.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Central America",
    "habitat": "Rainforest and coffee plantations",
    "diet": "Frogs, lizards and birds",
    "behavior": "Arboreal; ambushes prey.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Small, colourful palm pit viper with spiky scales above its eyes.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/1b/Bothriechis_schlegelii_from_Antioquia_department%2C_Colombia%2C_in_life.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Belize",
      "Costa Rica",
      "Guatemala",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama"
    ],
    "imagePhotographer": "Alejandro Arteaga, R. Alexander Pyron, Abel Batista, Jose Vieira, Elson Meneses Pelayo, Eric N. Smith, César L. Barrio Amorós, Claudia Koch, Stefanie Agne, Jorge H. Valencia, Lucas Bustamante, Kyle J. Harris",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bothriechis_schlegelii_from_Antioquia_department,_Colombia,_in_life.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Alejandro Arteaga, R. Alexander Pyron, Abel Batista, Jose Vieira, Elson Meneses Pelayo, Eric N. Smith, César L. Barrio Amorós, Claudia Koch, Stefanie Agne, Jorge H. Valencia, Lucas Bustamante, Kyle J. Harris (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothriechis&species=schlegelii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothriechis_schlegelii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothriechis%20schlegelii&searchType=species"
      }
    ],
    "altNames": [
      "Eyelash Palm Pitviper"
    ]
  },
  {
    "id": "side-striped-palm-pit-viper",
    "slug": "side-striped-palm-pit-viper",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Side-striped Palm Pit Viper",
    "scientific": "Bothriechis lateralis",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Green palm pit viper of Costa Rica and Panama.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Costa Rica and Panama",
    "habitat": "Montane rainforest",
    "diet": "Frogs and lizards",
    "behavior": "Arboreal; rests in trees.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Green palm pit viper of Costa Rica and Panama.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/52/Groengele-groefkopadder-2.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Costa Rica",
      "Panama"
    ],
    "imagePhotographer": "Patrick Gijsbers",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Groengele-groefkopadder-2.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Patrick Gijsbers (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothriechis&species=lateralis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothriechis_lateralis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothriechis%20lateralis&searchType=species"
      }
    ]
  },
  {
    "id": "black-speckled-palm-pit-viper",
    "slug": "black-speckled-palm-pit-viper",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Black-speckled Palm Pit Viper",
    "scientific": "Bothriechis nigroviridis",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Dark green palm pit viper of Central American cloud forest.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Central America",
    "habitat": "Cloud forest",
    "diet": "Frogs and lizards",
    "behavior": "Arboreal; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Dark green palm pit viper of Central American cloud forest.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/21/Bothriechis_nigroviridis_351398117.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Belize",
      "Costa Rica",
      "Guatemala",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama"
    ],
    "imagePhotographer": "Wouter Beukema",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Bothriechis_nigroviridis_351398117.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Wouter Beukema (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Bothriechis&species=nigroviridis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Bothriechis_nigroviridis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Bothriechis%20nigroviridis&searchType=species"
      }
    ]
  },
  {
    "id": "mexican-jumping-pit-viper",
    "slug": "mexican-jumping-pit-viper",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "requires expert review",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Mexican Jumping Pit Viper",
    "scientific": "Atropoides mexicanus",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Stocky pit viper that can lunge forward when striking.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Central America",
    "habitat": "Montane forest and coffee farms",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Stocky pit viper that can lunge forward when striking.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/1e/Atropoides-nummifer-1a.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Belize",
      "Costa Rica",
      "Guatemala",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama"
    ],
    "imagePhotographer": "Patrick Gijsbers",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Atropoides-nummifer-1a.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Patrick Gijsbers (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Atropoides&species=mexicanus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Atropoides_mexicanus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Atropoides%20mexicanus&searchType=species"
      }
    ]
  },
  {
    "id": "godmans-pit-viper",
    "slug": "godmans-pit-viper",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Godman's Pit Viper",
    "scientific": "Cerrophidion godmani",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Montane pit viper of Central America.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Central America",
    "habitat": "Montane forest and rocky slopes",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Montane pit viper of Central America.",
    "length": "0.4–0.7 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/0b/Godman%27s-groefkopadder-2.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Belize",
      "Costa Rica",
      "Guatemala",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama"
    ],
    "imagePhotographer": "Patrick Gijsbers",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Godman%27s-groefkopadder-2.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Patrick Gijsbers (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Cerrophidion&species=godmani"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Cerrophidion_godmani"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Cerrophidion%20godmani&searchType=species"
      }
    ]
  },
  {
    "id": "slender-hognosed-pit-viper",
    "slug": "slender-hognosed-pit-viper",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Slender Hognosed Pit Viper",
    "scientific": "Porthidium ophryomegas",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Small Central American pit viper with an upturned snout.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Central America",
    "habitat": "Dry forest and scrub",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Small Central American pit viper with an upturned snout.",
    "length": "0.4–0.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/67/Porthidium_ophryomegas.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Belize",
      "Costa Rica",
      "Guatemala",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama"
    ],
    "imagePhotographer": "Goodshort",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Porthidium_ophryomegas.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Goodshort (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Porthidium&species=ophryomegas"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Porthidium_ophryomegas"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Porthidium%20ophryomegas&searchType=species"
      }
    ]
  },
  {
    "id": "cantil",
    "slug": "cantil",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Cantil",
    "scientific": "Agkistrodon bilineatus",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Boldly patterned pit viper of Mexico and Central America.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Mexico and Central America",
    "habitat": "Dry forest, scrub and wetlands",
    "diet": "Rodents, frogs and fish",
    "behavior": "Terrestrial; often near water.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Boldly patterned pit viper of Mexico and Central America.",
    "length": "0.7–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Near Threatened",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/29/Agkistrodon_bilineatus_2.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Belize",
      "Costa Rica",
      "Guatemala",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama"
    ],
    "imagePhotographer": "User:Haplochromis",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Agkistrodon_bilineatus_2.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "User:Haplochromis (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Agkistrodon&species=bilineatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Agkistrodon_bilineatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Agkistrodon%20bilineatus&searchType=species"
      }
    ],
    "altNames": [
      "Mexican Cantil"
    ]
  },
  {
    "id": "taylors-cantil",
    "slug": "taylors-cantil",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Taylor's Cantil",
    "scientific": "Agkistrodon taylori",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Cantil of northeastern Mexico with ornate banding.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Mexico",
    "habitat": "Thorn scrub and rocky hills",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Cantil of northeastern Mexico with ornate banding.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/eb/Agkistrodon_taylori2.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Mexico"
    ],
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Agkistrodon_taylori2.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Author not recorded in Wikimedia Commons metadata (CC BY-SA 2.5); attribution via the file page: https://commons.wikimedia.org/wiki/File:Agkistrodon_taylori2.jpg",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Agkistrodon&species=taylori"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Agkistrodon_taylori"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Agkistrodon%20taylori&searchType=species"
      }
    ]
  },
  {
    "id": "florida-cottonmouth",
    "slug": "florida-cottonmouth",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Florida Cottonmouth",
    "scientific": "Agkistrodon conanti",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Venomous water snake of Florida; shows a white mouth when threatened.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Southeastern United States",
    "habitat": "Wetlands, swamps and rivers",
    "diet": "Fish, frogs and rodents",
    "behavior": "Semi-aquatic; basks near water.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Venomous water snake of Florida; shows a white mouth when threatened.",
    "length": "0.7–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/764420981/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "userpo",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/764420981",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) userpo, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Agkistrodon&species=conanti"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Agkistrodon_conanti"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Agkistrodon%20conanti&searchType=species"
      }
    ]
  },
  {
    "id": "western-rattlesnake",
    "slug": "western-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Western Rattlesnake",
    "scientific": "Crotalus oreganus",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Myotoxic"
    ],
    "note": "Widespread western rattlesnake; venom can cause serious tissue damage.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "Western North America",
    "habitat": "Grassland, woodland and rocky hills",
    "diet": "Rodents and rabbits",
    "behavior": "Terrestrial; warns with its rattle.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Widespread western rattlesnake; venom can cause serious tissue damage.",
    "length": "0.7–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/eb/Crotalus_oreganus.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Canada",
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Connor Long",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_oreganus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Connor Long (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=oreganus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_oreganus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20oreganus&searchType=species"
      }
    ]
  },
  {
    "id": "prairie-rattlesnake",
    "slug": "prairie-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Prairie Rattlesnake",
    "scientific": "Crotalus viridis",
    "rating": 4,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Rattlesnake of the North American prairies.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "North America",
    "habitat": "Prairie, grassland and rocky outcrops",
    "diet": "Rodents and prairie dogs",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Rattlesnake of the North American prairies.",
    "length": "0.7–1.1 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d8/Crotalus_viridis_-_Flickr_-_aspidoscelis_%2817%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Canada",
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Patrick Alexander from Las Cruces, NM",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_viridis_-_Flickr_-_aspidoscelis_(17).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Patrick Alexander from Las Cruces, NM (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=viridis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_viridis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20viridis&searchType=species"
      }
    ]
  },
  {
    "id": "red-diamond-rattlesnake",
    "slug": "red-diamond-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Red Diamond Rattlesnake",
    "scientific": "Crotalus ruber",
    "rating": 4,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Reddish rattlesnake of California and Baja California.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "California and Baja California",
    "habitat": "Coastal scrub, desert and rocky hills",
    "diet": "Rodents and rabbits",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Reddish rattlesnake of California and Baja California.",
    "length": "0.9–1.4 m",
    "activity": "Crepuscular",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/99/Crotalus_ruber1.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Caudatejake",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_ruber1.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Caudatejake (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=ruber"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_ruber"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20ruber&searchType=species"
      }
    ]
  },
  {
    "id": "black-tailed-rattlesnake",
    "slug": "black-tailed-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Black-tailed Rattlesnake",
    "scientific": "Crotalus molossus",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Rattlesnake with a black tail; venom can cause serious local effects.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "Southwestern United States and Mexico",
    "habitat": "Rocky hills, woodland and desert",
    "diet": "Rodents",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Rattlesnake with a black tail; venom can cause serious local effects.",
    "length": "0.7–1.1 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/47/Crotalus_molossus_-_Flickr_-_aspidoscelis_%282%29.jpg",
    "imageCredit": "Wikimedia / Patrick Alexander from Las Cruces, NM (CC0)",
    "countries": [
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Patrick Alexander from Las Cruces, NM",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_molossus_-_Flickr_-_aspidoscelis_(2).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Patrick Alexander from Las Cruces, NM (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=molossus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_molossus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20molossus&searchType=species"
      }
    ]
  },
  {
    "id": "sidewinder",
    "slug": "sidewinder",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Sidewinder",
    "scientific": "Crotalus cerastes",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Desert rattlesnake that moves sideways across loose sand.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "Southwestern United States",
    "habitat": "Desert dunes and scrub",
    "diet": "Rodents and lizards",
    "behavior": "Sidewinds across sand; buries itself.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Desert rattlesnake that moves sideways across loose sand.",
    "length": "0.4–0.7 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/70/Crotalus_cerastes_mesquite_springs_CA-2.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "derivative work: Victorrocha (talk · contribs) Crotalus_cerastes_mesquite_springs_CA.JPG: Tigerhawkvok (talk · contribs)",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_cerastes_mesquite_springs_CA-2.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "derivative work: Victorrocha (talk · contribs) Crotalus_cerastes_mesquite_springs_CA.JPG: Tigerhawkvok (talk · contribs) (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=cerastes"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_cerastes"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20cerastes&searchType=species"
      }
    ]
  },
  {
    "id": "rock-rattlesnake",
    "slug": "rock-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Rock Rattlesnake",
    "scientific": "Crotalus lepidus",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Small, banded rattlesnake of rocky mountains.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "Southwestern United States and Mexico",
    "habitat": "Rocky mountains and canyons",
    "diet": "Lizards and rodents",
    "behavior": "Terrestrial; hides among rocks.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Small, banded rattlesnake of rocky mountains.",
    "length": "0.4–0.7 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/21/Crotalus_lepidus_klauberi2.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Caudatejake",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_lepidus_klauberi2.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Caudatejake (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=lepidus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_lepidus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20lepidus&searchType=species"
      }
    ]
  },
  {
    "id": "twin-spotted-rattlesnake",
    "slug": "twin-spotted-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Twin-spotted Rattlesnake",
    "scientific": "Crotalus pricei",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Small montane rattlesnake of Arizona and Mexico.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "Arizona and Mexico",
    "habitat": "Montane forest and rocky slopes",
    "diet": "Lizards and rodents",
    "behavior": "Terrestrial; basks on rocks.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Small montane rattlesnake of Arizona and Mexico.",
    "length": "0.4–0.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c0/Crotalus_pricei_pricei.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Mexico"
    ],
    "imagePhotographer": "Juan Cruzado Cortés",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_pricei_pricei.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Juan Cruzado Cortés (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=pricei"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_pricei"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20pricei&searchType=species"
      }
    ]
  },
  {
    "id": "ridge-nosed-rattlesnake",
    "slug": "ridge-nosed-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Ridge-nosed Rattlesnake",
    "scientific": "Crotalus willardi",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Rare rattlesnake of Arizona's sky-island mountains.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "Arizona and Mexico",
    "habitat": "Montane forest and canyons",
    "diet": "Lizards, rodents and birds",
    "behavior": "Terrestrial; basks on rocks.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Rare rattlesnake of Arizona's sky-island mountains.",
    "length": "0.4–0.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/45/Crotalus_willardi_%2810.3897-zookeys.658.10665%29_Figure_5.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Mexico"
    ],
    "imagePhotographer": "Robert Bryson",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_willardi_(10.3897-zookeys.658.10665)_Figure_5.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "[Photo by Robert Bryson] Lemos-Espinal JA, Smith GR, Woolrich-Piña GA, Cruz A (2017) Amphibians and reptiles of the state of Chihuahua, Mexico, with comparisons with adjoining states. ZooKeys 658: 105-130. https://doi.org/10.3897/zookeys.658.10665 (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=willardi"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_willardi"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20willardi&searchType=species"
      }
    ]
  },
  {
    "id": "tiger-rattlesnake",
    "slug": "tiger-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Tiger Rattlesnake",
    "scientific": "Crotalus tigris",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Hemotoxic"
    ],
    "note": "Tiger-striped rattlesnake with potent venom.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "Arizona and Mexico",
    "habitat": "Desert scrub and rocky foothills",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Tiger-striped rattlesnake with potent venom.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/764232193/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Mexico"
    ],
    "imagePhotographer": "biobr1",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/764232193",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) biobr1, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=tigris"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_tigris"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20tigris&searchType=species"
      }
    ]
  },
  {
    "id": "tropical-rattlesnake",
    "slug": "tropical-rattlesnake",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Tropical Rattlesnake",
    "scientific": "Crotalus durissus",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Hemotoxic"
    ],
    "note": "South American rattlesnake, also called the cascabel; venom can cause paralysis.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "South America",
    "habitat": "Savanna, grassland and dry forest",
    "diet": "Rodents",
    "behavior": "Terrestrial; warns with its rattle.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "South American rattlesnake, also called the cascabel; venom can cause paralysis.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/90/Crotalus_durissus.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Leandro Avelar",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_durissus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Leandro Avelar (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=durissus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_durissus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20durissus&searchType=species"
      }
    ]
  },
  {
    "id": "northwestern-neotropical-rattlesnake",
    "slug": "northwestern-neotropical-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Northwestern Neotropical Rattlesnake",
    "scientific": "Crotalus culminatus",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Hemotoxic"
    ],
    "note": "Rattlesnake of western Mexico; venom affects nerves and blood.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "Mexico",
    "habitat": "Dry forest and scrub",
    "diet": "Rodents",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Rattlesnake of western Mexico; venom affects nerves and blood.",
    "length": "0.9–1.3 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2b/Crotalus_culminatus.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Mexico"
    ],
    "imagePhotographer": "Ruff tuff cream puff",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_culminatus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Ruff tuff cream puff (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=culminatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_culminatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20culminatus&searchType=species"
      }
    ]
  },
  {
    "id": "mexican-west-coast-rattlesnake",
    "slug": "mexican-west-coast-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Mexican West Coast Rattlesnake",
    "scientific": "Crotalus basiliscus",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Neurotoxic"
    ],
    "note": "Large rattlesnake of Mexico's Pacific coast.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "Mexico",
    "habitat": "Dry forest and rocky hills",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Large rattlesnake of Mexico's Pacific coast.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/37/Crotalus_basiliscus.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Mexico"
    ],
    "imagePhotographer": "snakecollector",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Crotalus_basiliscus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "snakecollector (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Crotalus&species=basiliscus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Crotalus_basiliscus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Crotalus%20basiliscus&searchType=species"
      }
    ]
  },
  {
    "id": "pygmy-rattlesnake",
    "slug": "pygmy-rattlesnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Pygmy Rattlesnake",
    "scientific": "Sistrurus miliarius",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Small rattlesnake with a tiny, buzzing rattle.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "Southeastern United States",
    "habitat": "Wetlands, pine forest and scrub",
    "diet": "Frogs, lizards and rodents",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Small rattlesnake with a tiny, buzzing rattle.",
    "length": "0.4–0.7 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/8c/Sistrurus_miliaris_miliaris_CDC.png",
    "imageCredit": "Wikimedia",
    "countries": [
      "United States"
    ],
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Sistrurus_miliaris_miliaris_CDC.png",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Sistrurus_miliaris_miliaris_CDC.png",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Author not recorded in Wikimedia Commons metadata (Public domain); attribution via the file page: https://commons.wikimedia.org/wiki/File:Sistrurus_miliaris_miliaris_CDC.png",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Sistrurus&species=miliarius"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Sistrurus_miliarius"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Sistrurus%20miliarius&searchType=species"
      }
    ]
  },
  {
    "id": "eastern-massasauga",
    "slug": "eastern-massasauga",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Eastern Massasauga",
    "scientific": "Sistrurus catenatus",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Wetland rattlesnake of the eastern United States and Canada.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "North America",
    "habitat": "Wetlands, prairies and marshes",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; basks near wetlands.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Wetland rattlesnake of the eastern United States and Canada.",
    "length": "0.5–0.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/727553769/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Canada",
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "noskcaj55",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/727553769",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) noskcaj55, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Sistrurus&species=catenatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Sistrurus_catenatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Sistrurus%20catenatus&searchType=species"
      }
    ]
  },
  {
    "id": "western-massasauga",
    "slug": "western-massasauga",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Western Massasauga",
    "scientific": "Sistrurus tergeminus",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Massasauga of the central North American prairies.",
    "family": "Viperidae",
    "category": "Rattlesnake",
    "region": "Central United States",
    "habitat": "Prairie, grassland and wetlands",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Massasauga of the central North American prairies.",
    "length": "0.5–0.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/0c/Sistrurus_catetanus_tergeminus_by_LA_Dawson.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "LA Dawson",
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Sistrurus_catetanus_tergeminus_by_LA_Dawson.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "LA Dawson (CC BY-SA 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Sistrurus&species=tergeminus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Sistrurus_tergeminus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Sistrurus%20tergeminus&searchType=species"
      }
    ]
  },
  {
    "id": "chinese-green-tree-viper",
    "slug": "chinese-green-tree-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Chinese Green Tree Viper",
    "scientific": "Trimeresurus stejnegeri",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Bright green tree viper of East and Southeast Asia.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "East and Southeast Asia",
    "habitat": "Forest and bamboo",
    "diet": "Frogs, lizards and birds",
    "behavior": "Arboreal; ambushes prey.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Bright green tree viper of East and Southeast Asia.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/cd/Trimeresurus_stejnegeri.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Evan Pickett",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Trimeresurus_stejnegeri.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Evan Pickett (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Trimeresurus&species=stejnegeri"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Trimeresurus_stejnegeri"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Trimeresurus%20stejnegeri&searchType=species"
      }
    ],
    "altNames": [
      "Stejneger's Pit Viper"
    ]
  },
  {
    "id": "sri-lankan-green-pit-viper",
    "slug": "sri-lankan-green-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "requires expert review",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Sri Lankan Green Pit Viper",
    "scientific": "Trimeresurus trigonocephalus",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Green pit viper found only in Sri Lanka.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Sri Lanka",
    "habitat": "Rainforest and tea plantations",
    "diet": "Frogs, lizards and birds",
    "behavior": "Arboreal; rests in trees.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Green pit viper found only in Sri Lanka.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/e2/Sri_Lanka_Green_Pit_Viper.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Sri Lanka"
    ],
    "imagePhotographer": "Gihan Jayaweera",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Sri_Lanka_Green_Pit_Viper.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Gihan Jayaweera (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Trimeresurus&species=trigonocephalus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Trimeresurus_trigonocephalus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Trimeresurus%20trigonocephalus&searchType=species"
      }
    ]
  },
  {
    "id": "mangrove-pit-viper",
    "slug": "mangrove-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Mangrove Pit Viper",
    "scientific": "Trimeresurus purpureomaculatus",
    "rating": 4,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Pit viper of Southeast Asian mangroves; venom can cause serious bleeding.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Southeast Asia",
    "habitat": "Mangroves and coastal forest",
    "diet": "Frogs and fish",
    "behavior": "Arboreal and semi-aquatic.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Pit viper of Southeast Asian mangroves; venom can cause serious bleeding.",
    "length": "0.7–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d8/Mangrove_Pit_Viper.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Psumuseum",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Mangrove_Pit_Viper.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Psumuseum (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Trimeresurus&species=purpureomaculatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Trimeresurus_purpureomaculatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Trimeresurus%20purpureomaculatus&searchType=species"
      }
    ]
  },
  {
    "id": "popes-pit-viper",
    "slug": "popes-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Pope's Pit Viper",
    "scientific": "Trimeresurus popeiorum",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Green pit viper of Southeast Asian forests.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Southeast Asia",
    "habitat": "Montane forest",
    "diet": "Frogs, lizards and birds",
    "behavior": "Arboreal; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Green pit viper of Southeast Asian forests.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/03/Trimeresurus_popeiorum%2C_Pope%27s_pit_viper_-_Doi_Phu_Kha_National_Park_%2846846412805%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Rushenb",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Trimeresurus_popeiorum,_Pope%27s_pit_viper_-_Doi_Phu_Kha_National_Park_(46846412805).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Rushenb (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Trimeresurus&species=popeiorum"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Trimeresurus_popeiorum"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Trimeresurus%20popeiorum&searchType=species"
      }
    ]
  },
  {
    "id": "red-tailed-pit-viper",
    "slug": "red-tailed-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Red-tailed Pit Viper",
    "scientific": "Trimeresurus erythrurus",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Pit viper of South and Southeast Asia with a reddish tail.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "South and Southeast Asia",
    "habitat": "Forest and farmland",
    "diet": "Frogs and rodents",
    "behavior": "Arboreal; rests in trees.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Pit viper of South and Southeast Asia with a reddish tail.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/f0/Trimeresurus_erythrurus_crotale_bambous_41.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Patrick JEAN",
    "imageLicense": "Attribution",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Trimeresurus_erythrurus_crotale_bambous_41.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Trimeresurus_erythrurus_crotale_bambous_41.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Patrick JEAN (Attribution) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Trimeresurus&species=erythrurus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Trimeresurus_erythrurus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Trimeresurus%20erythrurus&searchType=species"
      }
    ]
  },
  {
    "id": "white-lipped-island-pit-viper",
    "slug": "white-lipped-island-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "White-lipped Island Pit Viper",
    "scientific": "Trimeresurus insularis",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Island pit viper of Indonesia; venom can cause bleeding.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Indonesia",
    "habitat": "Forest and coastal scrub",
    "diet": "Frogs and lizards",
    "behavior": "Arboreal; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Island pit viper of Indonesia; venom can cause bleeding.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/76/White-lipped_Island_Pitviper%2C_Komodo%2C_ID-NT-MB%2C_ID-NT%2C_ID_imported_from_iNaturalist_photo_414496582.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Indonesia"
    ],
    "imagePhotographer": "no rights reserved",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:White-lipped_Island_Pitviper,_Komodo,_ID-NT-MB,_ID-NT,_ID_imported_from_iNaturalist_photo_414496582.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "no rights reserved (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Trimeresurus&species=insularis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Trimeresurus_insularis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Trimeresurus%20insularis&searchType=species"
      }
    ]
  },
  {
    "id": "bamboo-pit-viper",
    "slug": "bamboo-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "requires expert review",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Bamboo Pit Viper",
    "scientific": "Trimeresurus gramineus",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Green bamboo pit viper of India.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "India",
    "habitat": "Forest, bamboo and farmland",
    "diet": "Frogs, lizards and rodents",
    "behavior": "Arboreal; rests in bamboo.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Green bamboo pit viper of India.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "countries": [
      "India"
    ],
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/23/Trimeresurus_gramineus_cropped.jpg",
    "imageCredit": "Wikimedia",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Trimeresurus_gramineus_cropped.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Author not recorded in Wikimedia Commons metadata (CC BY-SA 3.0); attribution via the file page: https://commons.wikimedia.org/wiki/File:Trimeresurus_gramineus_cropped.jpg",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Trimeresurus&species=gramineus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Trimeresurus_gramineus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Trimeresurus%20gramineus&searchType=species"
      }
    ],
    "bangla": "বাঁশ বোড়া"
  },
  {
    "id": "malabar-pit-viper",
    "slug": "malabar-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "requires expert review",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Malabar Pit Viper",
    "scientific": "Trimeresurus malabaricus",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Colourful pit viper of India's Western Ghats.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Western Ghats, India",
    "habitat": "Rainforest",
    "diet": "Frogs, lizards and birds",
    "behavior": "Arboreal; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Colourful pit viper of India's Western Ghats.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "countries": [
      "India"
    ],
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/85/Trimeresurus_malabaricus_IMG_3349.jpg",
    "imageCredit": "Wikimedia",
    "imagePhotographer": "Pawar Pooja",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Trimeresurus_malabaricus_IMG_3349.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Pawar Pooja (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Trimeresurus&species=malabaricus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Trimeresurus_malabaricus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Trimeresurus%20malabaricus&searchType=species"
      }
    ]
  },
  {
    "id": "hagens-pit-viper",
    "slug": "hagens-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Hagen's Pit Viper",
    "scientific": "Trimeresurus hageni",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Pit viper of Southeast Asian forests.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Southeast Asia",
    "habitat": "Lowland rainforest",
    "diet": "Frogs and lizards",
    "behavior": "Arboreal; rests in trees.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Pit viper of Southeast Asian forests.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/be/Trimeresurus_hageni_2002_Indonesia_stamp.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Trimeresurus_hageni_2002_Indonesia_stamp.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Trimeresurus_hageni_2002_Indonesia_stamp.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Photographer not recorded in source — via Wikimedia Commons (Public domain)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Trimeresurus&species=hageni"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Trimeresurus_hageni"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Trimeresurus%20hageni&searchType=species"
      }
    ]
  },
  {
    "id": "mountain-pit-viper",
    "slug": "mountain-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Mountain Pit Viper",
    "scientific": "Ovophis monticola",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Montane pit viper of the Himalayas and Southeast Asia.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Himalayas and Southeast Asia",
    "habitat": "Montane forest and rocky slopes",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; basks on rocks.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Montane pit viper of the Himalayas and Southeast Asia.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b2/Indo-malayan_Mountain_Pitviper_%28Ovophis_monticola_convictus%29_%2818085351724%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Bernard DUPONT from FRANCE",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Indo-malayan_Mountain_Pitviper_(Ovophis_monticola_convictus)_(18085351724).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Bernard DUPONT from FRANCE (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Ovophis&species=monticola"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Ovophis_monticola"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Ovophis%20monticola&searchType=species"
      }
    ]
  },
  {
    "id": "brown-spotted-pit-viper",
    "slug": "brown-spotted-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Brown-spotted Pit Viper",
    "scientific": "Protobothrops mucrosquamatus",
    "rating": 4,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Pit viper of East and Southeast Asia; venom can cause serious bleeding.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "East and Southeast Asia",
    "habitat": "Forest and farmland",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial and arboreal.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Pit viper of East and Southeast Asia; venom can cause serious bleeding.",
    "length": "0.7–1.1 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/40/Trimeresurus_mucrosquamatus_Taiwan.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Evan Pickett",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Trimeresurus_mucrosquamatus_Taiwan.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Evan Pickett (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Protobothrops&species=mucrosquamatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Protobothrops_mucrosquamatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Protobothrops%20mucrosquamatus&searchType=species"
      }
    ]
  },
  {
    "id": "habu",
    "slug": "habu",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Habu",
    "scientific": "Protobothrops flavoviridis",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Venomous pit viper of Japan's Ryukyu Islands.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Ryukyu Islands, Japan",
    "habitat": "Forest, farmland and stone walls",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; often near houses.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Venomous pit viper of Japan's Ryukyu Islands.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/29/Habu-pitviper.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Japan"
    ],
    "imagePhotographer": "No specific photographer credit",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Habu-pitviper.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Habu-pitviper.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "No specific photographer credit (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Protobothrops&species=flavoviridis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Protobothrops_flavoviridis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Protobothrops%20flavoviridis&searchType=species"
      }
    ],
    "altNames": [
      "Okinawa Habu"
    ]
  },
  {
    "id": "jerdons-pit-viper",
    "slug": "jerdons-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Jerdon's Pit Viper",
    "scientific": "Protobothrops jerdonii",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Pit viper of the Himalayas and China.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Himalayas and China",
    "habitat": "Montane forest and grassland",
    "diet": "Rodents",
    "behavior": "Terrestrial; basks on rocks.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Pit viper of the Himalayas and China.",
    "length": "0.7–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/6e/Protobothropsjerdonii.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "China"
    ],
    "imagePhotographer": "Stickpen",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Protobothropsjerdonii.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Protobothropsjerdonii.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Stickpen (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Protobothrops&species=jerdonii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Protobothrops_jerdonii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Protobothrops%20jerdonii&searchType=species"
      }
    ]
  },
  {
    "id": "japanese-mamushi",
    "slug": "japanese-mamushi",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Japanese Mamushi",
    "scientific": "Gloydius blomhoffii",
    "rating": 4,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Mamushi of Japan, Korea and China; bites can cause serious tissue damage.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Japan, Korea and China",
    "habitat": "Forest, farmland and wetlands",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Mamushi of Japan, Korea and China; bites can cause serious tissue damage.",
    "length": "0.5–0.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/740171705/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "China",
      "Japan"
    ],
    "imagePhotographer": "watcherwoman",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://www.inaturalist.org/photos/740171705",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "watcherwoman (CC0) — via iNaturalist",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Gloydius&species=blomhoffii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Gloydius_blomhoffii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Gloydius%20blomhoffii&searchType=species"
      }
    ],
    "altNames": [
      "Mamushi"
    ]
  },
  {
    "id": "short-tailed-mamushi",
    "slug": "short-tailed-mamushi",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "requires expert review",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Short-tailed Mamushi",
    "scientific": "Gloydius brevicauda",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Mamushi of East Asia with a short tail.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "East Asia",
    "habitat": "Forest and grassland",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; basks by day.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Mamushi of East Asia with a short tail.",
    "length": "0.5–0.7 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/33/Gloydius_brevicaudus.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "China",
      "Japan",
      "South Korea",
      "Taiwan"
    ],
    "imagePhotographer": "Kim, Hyun-tae",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Gloydius_brevicaudus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Kim, Hyun-tae (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Gloydius&species=brevicauda"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Gloydius_brevicauda"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Gloydius%20brevicauda&searchType=species"
      }
    ]
  },
  {
    "id": "central-asian-pit-viper",
    "slug": "central-asian-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Central Asian Pit Viper",
    "scientific": "Gloydius intermedius",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Pit viper of Central Asian steppe and mountains.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Central Asia",
    "habitat": "Steppe, rocky slopes and river valleys",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; basks on rocks.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Pit viper of Central Asian steppe and mountains.",
    "length": "0.5–0.7 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/31/Gloydius_intermedius_by_Nick_Longrich.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Afghanistan",
      "Kazakhstan",
      "Kyrgyzstan",
      "Tajikistan",
      "Turkmenistan",
      "Uzbekistan"
    ],
    "imagePhotographer": "NickLongrich",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Gloydius_intermedius_by_Nick_Longrich.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "NickLongrich (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Gloydius&species=intermedius"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Gloydius_intermedius"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Gloydius%20intermedius&searchType=species"
      }
    ]
  },
  {
    "id": "halys-pit-viper",
    "slug": "halys-pit-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Halys Pit Viper",
    "scientific": "Gloydius halys",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Widespread pit viper of Central Asia.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "Central Asia",
    "habitat": "Steppe and rocky hills",
    "diet": "Rodents",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Widespread pit viper of Central Asia.",
    "length": "0.5–0.7 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/5d/%D0%A9%D0%B8%D1%82%D0%BE%D0%BC%D0%BE%D1%80%D0%B4%D0%BD%D0%B8%D0%BA_%D0%BD%D0%B0_%D0%91%D0%BE%D0%BB%D1%8C%D1%88%D0%BE%D0%B9_%D0%91%D0%B0%D0%B9%D0%BA%D0%B0%D0%BB%D1%8C%D1%81%D0%BA%D0%BE%D0%B9_%D1%82%D1%80%D0%BE%D0%BF%D0%B5.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Afghanistan",
      "Kazakhstan",
      "Kyrgyzstan",
      "Tajikistan",
      "Turkmenistan",
      "Uzbekistan"
    ],
    "imagePhotographer": "Dion Art",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:%D0%A9%D0%B8%D1%82%D0%BE%D0%BC%D0%BE%D1%80%D0%B4%D0%BD%D0%B8%D0%BA_%D0%BD%D0%B0_%D0%91%D0%BE%D0%BB%D1%8C%D1%88%D0%BE%D0%B9_%D0%91%D0%B0%D0%B9%D0%BA%D0%B0%D0%BB%D1%8C%D1%81%D0%BA%D0%BE%D0%B9_%D1%82%D1%80%D0%BE%D0%BF%D0%B5.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Dion Art (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Gloydius&species=halys"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Gloydius_halys"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Gloydius%20halys&searchType=species"
      }
    ]
  },
  {
    "id": "hundred-pace-viper",
    "slug": "hundred-pace-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Hundred-pace Viper",
    "scientific": "Deinagkistrodon acutus",
    "rating": 5,
    "venom": [
      "Hemotoxic",
      "Cytotoxic"
    ],
    "note": "Large, heavy pit viper of East Asia; venom can cause severe bleeding.",
    "family": "Viperidae",
    "category": "Pit viper",
    "region": "East and Southeast Asia",
    "habitat": "Montane forest and rocky streams",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Large, heavy pit viper of East Asia; venom can cause severe bleeding.",
    "length": "0.8–1.3 m",
    "activity": "Nocturnal",
    "conservation": "Vulnerable",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/752125947/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "max_tibby",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://www.inaturalist.org/photos/752125947",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "max_tibby (CC0) — via iNaturalist",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Deinagkistrodon&species=acutus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Deinagkistrodon_acutus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Deinagkistrodon%20acutus&searchType=species"
      }
    ],
    "altNames": [
      "Chinese Moccasin"
    ]
  },
  {
    "id": "feas-viper",
    "slug": "feas-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Fea's Viper",
    "scientific": "Azemiops feae",
    "rating": 3,
    "venom": [
      "Hemotoxic"
    ],
    "note": "Unusual viper of Southeast Asia and China with smooth scales.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Southeast Asia and China",
    "habitat": "Montane forest",
    "diet": "Rodents and frogs",
    "behavior": "Terrestrial; secretive.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Unusual viper of Southeast Asia and China with smooth scales.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/3f/Azemiops_feae_in_China.jpg",
    "imageCredit": "Wikimedia / Max Tibby (CC0)",
    "countries": [
      "Cambodia",
      "China",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Max Tibby",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Azemiops_feae_in_China.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Max Tibby (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Azemiops&species=feae"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Azemiops_feae"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Azemiops%20feae&searchType=species"
      }
    ]
  },
  {
    "id": "rhombic-night-adder",
    "slug": "rhombic-night-adder",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Rhombic Night Adder",
    "scientific": "Causus rhombeatus",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Night adder of sub-Saharan Africa; venom can cause painful swelling.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Sub-Saharan Africa",
    "habitat": "Savanna, wetlands and farmland",
    "diet": "Frogs and toads",
    "behavior": "Nocturnal; hunts frogs.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Night adder of sub-Saharan Africa; venom can cause painful swelling.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/7b/Causus_rhombeatus00.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Angola",
      "Botswana",
      "Cameroon",
      "DR Congo",
      "Ethiopia",
      "Ghana",
      "Kenya",
      "Mozambique",
      "Namibia",
      "Nigeria",
      "South Africa",
      "Tanzania",
      "Uganda",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "Paul venter",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Causus_rhombeatus00.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Paul venter (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Causus&species=rhombeatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Causus_rhombeatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Causus%20rhombeatus&searchType=species"
      }
    ]
  },
  {
    "id": "west-african-night-adder",
    "slug": "west-african-night-adder",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "West African Night Adder",
    "scientific": "Causus maculatus",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Night adder that feeds mainly on toads.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "West Africa",
    "habitat": "Savanna and wetlands",
    "diet": "Toads and frogs",
    "behavior": "Nocturnal; hunts amphibians.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Night adder that feeds mainly on toads.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/74/Causus_maculatus_in_Gabon.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cameroon",
      "Ghana",
      "Nigeria"
    ],
    "imagePhotographer": "Ryan van Huyssteen",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Causus_maculatus_in_Gabon.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Ryan van Huyssteen (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Causus&species=maculatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Causus_maculatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Causus%20maculatus&searchType=species"
      }
    ]
  },
  {
    "id": "leaf-nosed-viper",
    "slug": "leaf-nosed-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-02",
    "name": "Leaf-nosed Viper",
    "scientific": "Eristicophis macmahoni",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Desert viper with a leaf-shaped nose scale.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Pakistan, Afghanistan and Iran",
    "habitat": "Desert dunes and rocky plains",
    "diet": "Lizards and rodents",
    "behavior": "Terrestrial; buries itself in sand.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Desert viper with a leaf-shaped nose scale.",
    "length": "0.3–0.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b8/Eristicophis_macmahonii.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Afghanistan",
      "Pakistan"
    ],
    "imagePhotographer": "Tad Arensmeier from St. Louis, MO, USA",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Eristicophis_macmahonii.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Tad Arensmeier from St. Louis, MO, USA (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Eristicophis&species=macmahoni"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Eristicophis_macmahoni"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Eristicophis%20macmahoni&searchType=species"
      }
    ],
    "altNames": [
      "McMahon's Viper",
      "Eristicophis macmahonii"
    ]
  },
  {
    "id": "persian-horned-viper",
    "slug": "persian-horned-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Persian Horned Viper",
    "scientific": "Pseudocerastes persicus",
    "rating": 4,
    "venom": [
      "Cytotoxic",
      "Hemotoxic"
    ],
    "note": "Horned viper of the Middle East; venom can cause serious local damage.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Middle East",
    "habitat": "Desert and rocky hills",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Horned viper of the Middle East; venom can cause serious local damage.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b4/Pseudocerastes_persicus_By_Omid_Mozaffar_%2849819697863%29.jpg",
    "imageCredit": "Wikimedia / Omid Mozaffari (CC BY 2.0)",
    "countries": [
      "Israel",
      "Jordan",
      "Oman",
      "Saudi Arabia",
      "United Arab Emirates",
      "Yemen"
    ],
    "imagePhotographer": "Omid Mozaffari",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Pseudocerastes_persicus_By_Omid_Mozaffar_(49819697863).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Omid Mozaffari (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pseudocerastes&species=persicus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pseudocerastes_persicus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pseudocerastes%20persicus&searchType=species"
      }
    ]
  },
  {
    "id": "spider-tailed-horned-viper",
    "slug": "spider-tailed-horned-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Spider-tailed Horned Viper",
    "scientific": "Pseudocerastes urarachnoides",
    "rating": 4,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Iranian viper whose tail tip looks like a spider and lures birds.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Iran",
    "habitat": "Rocky mountains and scrub",
    "diet": "Birds and lizards",
    "behavior": "Ambush hunter; wiggles its spider-like tail.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Iranian viper whose tail tip looks like a spider and lures birds.",
    "length": "0.5–0.8 m",
    "activity": "Diurnal",
    "conservation": "Near Threatened",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/27/Pseudocerastes_urarachnoides_2018.jpg",
    "imageCredit": "Wikimedia / Omid Mozaffari (Public domain)",
    "countries": [
      "Iran"
    ],
    "imagePhotographer": "Omid Mozaffari",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Pseudocerastes_urarachnoides_2018.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Pseudocerastes_urarachnoides_2018.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Omid Mozaffari (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pseudocerastes&species=urarachnoides"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pseudocerastes_urarachnoides"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pseudocerastes%20urarachnoides&searchType=species"
      }
    ]
  },
  {
    "id": "sahara-sand-viper",
    "slug": "sahara-sand-viper",
    "continents": [
      "Africa",
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Sahara Sand Viper",
    "scientific": "Cerastes vipera",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Small sand viper of the Sahara; venom can cause local pain and swelling.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "North Africa and Middle East",
    "habitat": "Sandy desert",
    "diet": "Lizards and rodents",
    "behavior": "Burrows in sand; sidewinds.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Small sand viper of the Sahara; venom can cause local pain and swelling.",
    "length": "0.3–0.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a6/Cerastes_vipera.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Algeria",
      "Egypt",
      "Israel",
      "Jordan",
      "Libya",
      "Morocco",
      "Oman",
      "Saudi Arabia",
      "Tunisia",
      "United Arab Emirates",
      "Yemen"
    ],
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Cerastes_vipera.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Author not recorded in Wikimedia Commons metadata (CC BY-SA 2.5); attribution via the file page: https://commons.wikimedia.org/wiki/File:Cerastes_vipera.jpg",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Cerastes&species=vipera"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Cerastes_vipera"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Cerastes%20vipera&searchType=species"
      }
    ]
  },
  {
    "id": "arabian-horned-viper",
    "slug": "arabian-horned-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Arabian Horned Viper",
    "scientific": "Cerastes gasperettii",
    "rating": 3,
    "venom": [
      "Cytotoxic"
    ],
    "note": "Horned viper of the Arabian Peninsula.",
    "family": "Viperidae",
    "category": "Viper",
    "region": "Arabian Peninsula",
    "habitat": "Desert and sandy scrub",
    "diet": "Lizards and rodents",
    "behavior": "Terrestrial; buries itself in sand.",
    "status": "Venomous",
    "ratingLabel": "Medically significant potential",
    "profile": "Horned viper of the Arabian Peninsula.",
    "length": "0.4–0.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/73/Cerastes_gasperetti_%28hornless%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Oman",
      "Saudi Arabia",
      "United Arab Emirates",
      "Yemen"
    ],
    "imagePhotographer": "Zuhair Amr",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Cerastes_gasperetti_(hornless).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Zuhair Amr (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Cerastes&species=gasperettii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Cerastes_gasperettii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Cerastes%20gasperettii&searchType=species"
      }
    ]
  },
  {
    "id": "vine-snake",
    "slug": "vine-snake",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Vine Snake",
    "scientific": "Oxybelis aeneus",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Slender brown vine snake with mild venom; looks like a twig.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Central and South America",
    "habitat": "Forest and scrub",
    "diet": "Lizards and frogs",
    "behavior": "Arboreal; sways like a vine.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Slender brown vine snake with mild venom; looks like a twig.",
    "length": "1.2–1.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/35/Mexican_vine_snake.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "The Cosmonaut",
    "imageLicense": "CC BY-SA 2.5 ca",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/ca/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Mexican_vine_snake.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "The Cosmonaut (CC BY-SA 2.5 ca) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Oxybelis&species=aeneus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Oxybelis_aeneus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Oxybelis%20aeneus&searchType=species"
      }
    ]
  },
  {
    "id": "green-vine-snake",
    "slug": "green-vine-snake",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Green Vine Snake",
    "scientific": "Oxybelis fulgidus",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Bright green vine snake with mild venom.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Central and South America",
    "habitat": "Rainforest canopy",
    "diet": "Lizards and frogs",
    "behavior": "Arboreal; hunts in trees.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Bright green vine snake with mild venom.",
    "length": "1.5–2.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/5a/Oxybelis_fulgidus_%28Yasuni%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Geoff Gallice",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Oxybelis_fulgidus_(Yasuni).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Geoff Gallice (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Oxybelis&species=fulgidus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Oxybelis_fulgidus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Oxybelis%20fulgidus&searchType=species"
      }
    ]
  },
  {
    "id": "long-nosed-vine-snake",
    "slug": "long-nosed-vine-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Long-nosed Vine Snake",
    "scientific": "Ahaetulla nasuta",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Slender green vine snake with a pointed snout and mild venom.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South and Southeast Asia",
    "habitat": "Forest and bushes",
    "diet": "Lizards and frogs",
    "behavior": "Arboreal; sways like a branch.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Slender green vine snake with a pointed snout and mild venom.",
    "length": "1.0–1.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/de/Davidraju_Vine_snake.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Davidvraju",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Davidraju_Vine_snake.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Davidvraju (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Ahaetulla&species=nasuta"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Ahaetulla_nasuta"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Ahaetulla%20nasuta&searchType=species"
      }
    ],
    "altNames": [
      "Indian Vine Snake"
    ],
    "bangla": "লাউডগা"
  },
  {
    "id": "oriental-whip-snake",
    "slug": "oriental-whip-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Oriental Whip Snake",
    "scientific": "Ahaetulla prasina",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Bright green whip snake with mild venom.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South and Southeast Asia",
    "habitat": "Forest and gardens",
    "diet": "Lizards and frogs",
    "behavior": "Arboreal; hunts in trees.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Bright green whip snake with mild venom.",
    "length": "1.2–1.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/de/Ahaetulla-prasina-kaeng-krachan-national-park.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Rushenb",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Ahaetulla-prasina-kaeng-krachan-national-park.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Rushenb (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Ahaetulla&species=prasina"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Ahaetulla_prasina"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Ahaetulla%20prasina&searchType=species"
      }
    ],
    "altNames": [
      "Asian Vine Snake"
    ]
  },
  {
    "id": "brown-vine-snake",
    "slug": "brown-vine-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Brown Vine Snake",
    "scientific": "Ahaetulla pulverulenta",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Brown vine snake of South Asia with mild venom.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South Asia",
    "habitat": "Forest and scrub",
    "diet": "Lizards",
    "behavior": "Arboreal; camouflaged as a twig.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Brown vine snake of South Asia with mild venom.",
    "length": "0.9–1.3 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/f1/Ahaetulla_pulverulenta5.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Gihan Jayaweera",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Ahaetulla_pulverulenta5.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Gihan Jayaweera (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Ahaetulla&species=pulverulenta"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Ahaetulla_pulverulenta"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Ahaetulla%20pulverulenta&searchType=species"
      }
    ]
  },
  {
    "id": "common-vine-snake",
    "slug": "common-vine-snake",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Common Vine Snake",
    "scientific": "Thelotornis capensis",
    "rating": 4,
    "venom": [
      "Hemotoxic"
    ],
    "note": "African twig snake; venom can cause serious bleeding despite its mild manner.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southern and East Africa",
    "habitat": "Savanna woodland and scrub",
    "diet": "Lizards, birds and frogs",
    "behavior": "Arboreal; freezes like a twig.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "African twig snake; venom can cause serious bleeding despite its mild manner.",
    "length": "1.0–1.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/3c/Thelotornis_capensis_capensis_15216611.jpg",
    "imageCredit": "Wikimedia / Wynand Uys (CC BY 4.0)",
    "countries": [
      "Ethiopia",
      "Kenya",
      "Tanzania",
      "Uganda"
    ],
    "imagePhotographer": "Wynand Uys",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Thelotornis_capensis_capensis_15216611.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Wynand Uys (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Thelotornis&species=capensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Thelotornis_capensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Thelotornis%20capensis&searchType=species"
      }
    ],
    "altNames": [
      "Southern Vine Snake"
    ]
  },
  {
    "id": "bird-snake",
    "slug": "bird-snake",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Bird Snake",
    "scientific": "Thelotornis kirtlandii",
    "rating": 4,
    "venom": [
      "Hemotoxic"
    ],
    "note": "African bird snake with haemotoxic venom.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Central and West Africa",
    "habitat": "Rainforest",
    "diet": "Birds and lizards",
    "behavior": "Arboreal; hunts in trees.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "African bird snake with haemotoxic venom.",
    "length": "1.0–1.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/aa/NHM_London_Twig_snake_%28Thelotornis_kirtlandii%29.jpg",
    "imageCredit": "Wikimedia / Chipmunkdavis (CC BY-SA 3.0)",
    "countries": [
      "Cameroon",
      "DR Congo",
      "Ghana",
      "Nigeria"
    ],
    "imagePhotographer": "Chipmunkdavis",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:NHM_London_Twig_snake_(Thelotornis_kirtlandii).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Chipmunkdavis (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Thelotornis&species=kirtlandii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Thelotornis_kirtlandii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Thelotornis%20kirtlandii&searchType=species"
      }
    ]
  },
  {
    "id": "keel-bellied-whip-snake",
    "slug": "keel-bellied-whip-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Keel-bellied Whip Snake",
    "scientific": "Dryophiops rubescens",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Slender whip snake of Southeast Asian forests.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeast Asia",
    "habitat": "Rainforest",
    "diet": "Lizards",
    "behavior": "Arboreal; fast-moving.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Slender whip snake of Southeast Asian forests.",
    "length": "1.0–1.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b4/Dryophiops_rubescens_Hardwicke.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Thomas Hardwicke",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Dryophiops_rubescens_Hardwicke.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Dryophiops_rubescens_Hardwicke.jpg",
    "mediaType": "illustration",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Thomas Hardwicke (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Dryophiops&species=rubescens"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Dryophiops_rubescens"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Dryophiops%20rubescens&searchType=species"
      }
    ]
  },
  {
    "id": "barred-tree-snake",
    "slug": "barred-tree-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Barred Tree Snake",
    "scientific": "Boiga forsteni",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Large tree snake of South Asia with mild venom.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South Asia",
    "habitat": "Forest and farmland",
    "diet": "Birds, lizards and rodents",
    "behavior": "Arboreal and nocturnal.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Large tree snake of South Asia with mild venom.",
    "length": "1.5–2.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/3e/Forsten%E2%80%99s_Cat_Snake.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Jidnesh Doshi",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Forsten%E2%80%99s_Cat_Snake.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Jidnesh Doshi (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Boiga&species=forsteni"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Boiga_forsteni"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Boiga%20forsteni&searchType=species"
      }
    ],
    "altNames": [
      "Forsten's Cat Snake"
    ]
  },
  {
    "id": "dog-toothed-cat-snake",
    "slug": "dog-toothed-cat-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Dog-toothed Cat Snake",
    "scientific": "Boiga cynodon",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Large cat-eyed tree snake with mild venom.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeast Asia",
    "habitat": "Rainforest",
    "diet": "Birds and bats",
    "behavior": "Arboreal; hunts at night.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Large cat-eyed tree snake with mild venom.",
    "length": "1.5–2.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/72/Boiga_Cynodon_Cameron_Highlands.JPG",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Bjørn Christian Tørrissen",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Boiga_Cynodon_Cameron_Highlands.JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Bjørn Christian Tørrissen (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Boiga&species=cynodon"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Boiga_cynodon"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Boiga%20cynodon&searchType=species"
      }
    ]
  },
  {
    "id": "common-cat-snake",
    "slug": "common-cat-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Common Cat Snake",
    "scientific": "Boiga trigonata",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Small cat-eyed snake of South Asia with mild venom.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South Asia",
    "habitat": "Scrub, farmland and villages",
    "diet": "Lizards and birds",
    "behavior": "Nocturnal; climbs trees and walls.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Small cat-eyed snake of South Asia with mild venom.",
    "length": "0.7–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/72/Common_Cat_Snake_02.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Jidnesh Doshi",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Common_Cat_Snake_02.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Jidnesh Doshi (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Boiga&species=trigonata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Boiga_trigonata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Boiga%20trigonata&searchType=species"
      }
    ],
    "altNames": [
      "Indian Cat Snake"
    ],
    "bangla": "বেড়াল সাপ"
  },
  {
    "id": "tawny-cat-snake",
    "slug": "tawny-cat-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category); GBIF Backbone",
    "verifiedAt": "2026-12-02",
    "name": "Tawny Cat Snake",
    "scientific": "Boiga ochracea",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Tawny tree snake of South and Southeast Asia.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South and Southeast Asia",
    "habitat": "Forest and farmland",
    "diet": "Birds and rodents",
    "behavior": "Arboreal and nocturnal.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Tawny tree snake of South and Southeast Asia.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/0f/Boiga_ochracea_Tawny_Cat_snake_by_Ashahar_alias_Krishna_Khan.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Ashahar alias Krishna Khan",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Boiga_ochracea_Tawny_Cat_snake_by_Ashahar_alias_Krishna_Khan.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Ashahar alias Krishna Khan (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Boiga&species=ochracea"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Boiga_ochracea"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Boiga%20ochracea&searchType=species"
      }
    ]
  },
  {
    "id": "banded-flying-snake",
    "slug": "banded-flying-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Banded Flying Snake",
    "scientific": "Chrysopelea pelias",
    "rating": 1,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Flying snake that glides between trees; mild venom.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeast Asia",
    "habitat": "Rainforest",
    "diet": "Lizards",
    "behavior": "Arboreal; glides from tree to tree.",
    "status": "Mildly venomous",
    "ratingLabel": "Low / poorly characterized effects",
    "profile": "Flying snake that glides between trees; mild venom.",
    "length": "0.9–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/6f/Chrysopelea_pelias.jpg",
    "imageCredit": "Wikimedia / Fauché Joël (CC BY-SA 4.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Fauché Joël",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Chrysopelea_pelias.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Fauché Joël (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Chrysopelea&species=pelias"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Chrysopelea_pelias"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Chrysopelea%20pelias&searchType=species"
      }
    ]
  },
  {
    "id": "golden-flying-snake",
    "slug": "golden-flying-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Golden Flying Snake",
    "scientific": "Chrysopelea ornata",
    "rating": 1,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Golden flying snake that flattens its body to glide.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South and Southeast Asia",
    "habitat": "Forest and gardens",
    "diet": "Lizards",
    "behavior": "Arboreal; glides between trees.",
    "status": "Mildly venomous",
    "ratingLabel": "Low / poorly characterized effects",
    "profile": "Golden flying snake that flattens its body to glide.",
    "length": "1.0–1.4 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b6/Chrysopelea_ornata.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "LA Dawson",
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Chrysopelea_ornata.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "LA Dawson (CC BY-SA 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Chrysopelea&species=ornata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Chrysopelea_ornata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Chrysopelea%20ornata&searchType=species"
      }
    ],
    "altNames": [
      "Ornate Flying Snake"
    ]
  },
  {
    "id": "garter-snake",
    "slug": "garter-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Garter Snake",
    "scientific": "Thamnophis sirtalis",
    "rating": 1,
    "venom": ["Mild venom (Duvernoy's gland)"],
    "note": "Common garter snake; mildly venomous but not dangerous to humans; often found near water.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "North America",
    "habitat": "Wetlands, meadows and gardens",
    "diet": "Frogs, fish and worms",
    "behavior": "Terrestrial and semi-aquatic.",
    "status": "Mildly venomous",
    "ratingLabel": "Low reported human effect",
    "profile": "Common garter snake; mildly venomous but not dangerous to humans; often found near water.",
    "length": "0.5–0.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/68/Thamnophis_sirtalis_ssp._sirtalis_-_Eastern_Garter_Snake.jpg",
    "imageCredit": "Wikimedia / Jasper Shide (CC0)",
    "countries": [
      "Canada",
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Jasper Shide",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Thamnophis_sirtalis_ssp._sirtalis_-_Eastern_Garter_Snake.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Jasper Shide (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Thamnophis&species=sirtalis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Thamnophis_sirtalis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Thamnophis%20sirtalis&searchType=species"
      }
    ],
    "altNames": [
      "Common Garter Snake"
    ]
  },
  {
    "id": "western-terrestrial-garter-snake",
    "slug": "western-terrestrial-garter-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Western Terrestrial Garter Snake",
    "scientific": "Thamnophis elegans",
    "rating": 1,
    "venom": ["Mild venom (Duvernoy's gland)"],
    "note": "Garter snake of western North America; mildly venomous but not dangerous to humans.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Western North America",
    "habitat": "Wetlands, grassland and mountains",
    "diet": "Frogs, fish and rodents",
    "behavior": "Terrestrial and semi-aquatic.",
    "status": "Mildly venomous",
    "ratingLabel": "Low reported human effect",
    "profile": "Garter snake of western North America; mildly venomous but not dangerous to humans.",
    "length": "0.6–1.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/48379/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Canada",
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "no rights reserved",
    "imageLicense": "CC0 1.0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://www.inaturalist.org/photos/48379",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "no rights reserved",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Thamnophis&species=elegans"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Thamnophis_elegans"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Thamnophis%20elegans&searchType=species"
      }
    ]
  },
  {
    "id": "plains-garter-snake",
    "slug": "plains-garter-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Plains Garter Snake",
    "scientific": "Thamnophis radix",
    "rating": 1,
    "venom": ["Mild venom (Duvernoy's gland)"],
    "note": "Garter snake of the North American prairies.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Central North America",
    "habitat": "Prairie, wetlands and farmland",
    "diet": "Frogs, fish and worms",
    "behavior": "Terrestrial and semi-aquatic.",
    "status": "Mildly venomous",
    "ratingLabel": "Low reported human effect",
    "profile": "Garter snake of the North American prairies.",
    "length": "0.6–0.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/af/Plains_Garter_Snake_%28Thamnophis_radix%29_-_Saskatoon%2C_Saskatchewan_2014-09-20_%2801%29.jpg",
    "imageCredit": "Wikimedia / Ryan Hodnett (CC BY-SA 4.0)",
    "countries": [
      "Canada",
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Ryan Hodnett",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Plains_Garter_Snake_(Thamnophis_radix)_-_Saskatoon,_Saskatchewan_2014-09-20_(01).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Own work",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Thamnophis&species=radix"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Thamnophis_radix"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Thamnophis%20radix&searchType=species"
      }
    ]
  },
  {
    "id": "checkered-garter-snake",
    "slug": "checkered-garter-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Checkered Garter Snake",
    "scientific": "Thamnophis marcianus",
    "rating": 1,
    "venom": ["Mild neurotoxic venom"],
    "note": "Checkered garter snake of the southern United States and Mexico.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southern United States and Mexico",
    "habitat": "Wetlands and grassland",
    "diet": "Frogs and fish",
    "behavior": "Terrestrial and semi-aquatic.",
    "status": "Mildly venomous",
    "ratingLabel": "Low reported human effect",
    "profile": "Checkered garter snake of the southern United States and Mexico.",
    "length": "0.5–0.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/42/Thamnophis_marcianus.jpg",
    "imageCredit": "Wikimedia / The original uploader was Dawson at English Wikipedia. (CC BY-SA 2.5)",
    "countries": [
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "The original uploader was Dawson at English Wikipedia.",
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Thamnophis_marcianus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "own work by the original uploader",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Thamnophis&species=marcianus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Thamnophis_marcianus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Thamnophis%20marcianus&searchType=species"
      }
    ]
  },
  {
    "id": "eastern-hognose-snake",
    "slug": "eastern-hognose-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Eastern Hognose Snake",
    "scientific": "Heterodon platirhinos",
    "rating": 1,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Hognose snake that plays dead when threatened; mild venom.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Eastern United States",
    "habitat": "Sandy woodland and fields",
    "diet": "Toads",
    "behavior": "Terrestrial; digs with its upturned snout.",
    "status": "Mildly venomous",
    "ratingLabel": "Low / poorly characterized effects",
    "profile": "Hognose snake that plays dead when threatened; mild venom.",
    "length": "0.5–0.9 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/198456500/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "evangrimes",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/198456500",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) evangrimes, some rights reserved (CC BY), uploaded by evangrimes",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Heterodon&species=platirhinos"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Heterodon_platirhinos"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Heterodon%20platirhinos&searchType=species"
      }
    ],
    "altNames": [
      "Spreading Adder"
    ]
  },
  {
    "id": "southern-hognose-snake",
    "slug": "southern-hognose-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Southern Hognose Snake",
    "scientific": "Heterodon simus",
    "rating": 1,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Rare hognose snake of the southeastern United States.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeastern United States",
    "habitat": "Sandy pine forest and scrub",
    "diet": "Toads",
    "behavior": "Terrestrial; burrows in sand.",
    "status": "Mildly venomous",
    "ratingLabel": "Low / poorly characterized effects",
    "profile": "Rare hognose snake of the southeastern United States.",
    "length": "0.4–0.6 m",
    "activity": "Diurnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a3/Adult_Heterodon_simus.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "Caudatejake",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Adult_Heterodon_simus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Caudatejake (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Heterodon&species=simus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Heterodon_simus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Heterodon%20simus&searchType=species"
      }
    ]
  },
  {
    "id": "mexican-hognose-snake",
    "slug": "mexican-hognose-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Mexican Hognose Snake",
    "scientific": "Heterodon kennerlyi",
    "rating": 1,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Hognose snake of Mexico and the southwestern United States.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Mexico and Southwestern United States",
    "habitat": "Desert and grassland",
    "diet": "Toads",
    "behavior": "Terrestrial; burrows.",
    "status": "Mildly venomous",
    "ratingLabel": "Low / poorly characterized effects",
    "profile": "Hognose snake of Mexico and the southwestern United States.",
    "length": "0.4–0.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/45/Heterodon_kennerlyi_range_map.png",
    "imageCredit": "Wikimedia",
    "countries": [
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "JorikThePooh",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Heterodon_kennerlyi_range_map.png",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "JorikThePooh (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Heterodon&species=kennerlyi"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Heterodon_kennerlyi"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Heterodon%20kennerlyi&searchType=species"
      }
    ]
  },
  {
    "id": "black-rat-snake",
    "slug": "black-rat-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Black Rat Snake",
    "scientific": "Pantherophis obsoletus",
    "rating": 0,
    "venom": [],
    "note": "Large rat snake, also called the western rat snake; harmless constrictor.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Central and Eastern United States",
    "habitat": "Woodland, farmland and barns",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial and climbing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Large rat snake, also called the western rat snake; harmless constrictor.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2f/Texas_Rat_Snake_%28Pantherophis_obsoletus%29_photographed_in_Liberty_Co.%2C_Texas._W._L._Farr.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "Wilafa",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Texas_Rat_Snake_(Pantherophis_obsoletus)_photographed_in_Liberty_Co.,_Texas._W._L._Farr.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Wilafa (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pantherophis&species=obsoletus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pantherophis_obsoletus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pantherophis%20obsoletus&searchType=species"
      }
    ],
    "altNames": [
      "Western Rat Snake"
    ]
  },
  {
    "id": "yellow-rat-snake",
    "slug": "yellow-rat-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Yellow Rat Snake",
    "scientific": "Pantherophis quadrivittatus",
    "rating": 0,
    "venom": [],
    "note": "Yellow rat snake of the southeastern United States; harmless.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeastern United States",
    "habitat": "Woodland, wetlands and farmland",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial and climbing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Yellow rat snake of the southeastern United States; harmless.",
    "length": "1.2–1.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/766779582/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "bitty_reilly",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/766779582",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) bitty_reilly, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pantherophis&species=quadrivittatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pantherophis_quadrivittatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pantherophis%20quadrivittatus&searchType=species"
      }
    ],
    "altNames": [
      "Chicken Snake"
    ]
  },
  {
    "id": "eastern-rat-snake",
    "slug": "eastern-rat-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Eastern Rat Snake",
    "scientific": "Pantherophis alleghaniensis",
    "rating": 0,
    "venom": [],
    "note": "Large rat snake of eastern North America; harmless.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Eastern United States",
    "habitat": "Woodland, farmland and rocky hills",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial and climbing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Large rat snake of eastern North America; harmless.",
    "length": "1.2–1.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/99/Pantherophis_alleghaniensis_Stanton_1.jpg",
    "imageCredit": "Wikimedia / Rstanton13 (CC BY-SA 4.0)",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "Rstanton13",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Pantherophis_alleghaniensis_Stanton_1.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Rstanton13 (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pantherophis&species=alleghaniensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pantherophis_alleghaniensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pantherophis%20alleghaniensis&searchType=species"
      }
    ],
    "altNames": [
      "Black Rat Snake"
    ]
  },
  {
    "id": "aesculapian-snake",
    "slug": "aesculapian-snake",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Aesculapian Snake",
    "scientific": "Zamenis longissimus",
    "rating": 0,
    "venom": [],
    "note": "Large European rat snake, symbol of medicine; harmless.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Europe",
    "habitat": "Woodland, rocky hills and ruins",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial and climbing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Large European rat snake, symbol of medicine; harmless.",
    "length": "1.2–1.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/03/Zamenis_longissimus_%282%29.jpg",
    "imageCredit": "Wikimedia / Arthur Badel (CC BY 4.0)",
    "countries": [
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Portugal",
      "Spain",
      "United Kingdom"
    ],
    "imagePhotographer": "Arthur Badel",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Zamenis_longissimus_(2).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Arthur Badel (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Zamenis&species=longissimus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Zamenis_longissimus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Zamenis%20longissimus&searchType=species"
      }
    ]
  },
  {
    "id": "four-lined-snake",
    "slug": "four-lined-snake",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Four-lined Snake",
    "scientific": "Elaphe quatuorlineata",
    "rating": 0,
    "venom": [],
    "note": "Large Mediterranean rat snake with four dark lines.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southern Europe",
    "habitat": "Scrub, woodland and farmland",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial; basks on rocks.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Large Mediterranean rat snake with four dark lines.",
    "length": "1.2–1.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b0/Four-lined_Snake_%28Elaphe_quatuorlineata%29_%28Captive_specimen%29_%2830474530948%29.jpg",
    "imageCredit": "Wikimedia / Bernard DUPONT from FRANCE (CC BY-SA 2.0)",
    "countries": [
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Portugal",
      "Spain",
      "United Kingdom"
    ],
    "imagePhotographer": "Bernard DUPONT from FRANCE",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Four-lined_Snake_(Elaphe_quatuorlineata)_(Captive_specimen)_(30474530948).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Four-lined Snake (Elaphe quatuorlineata) (Captive specimen)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Elaphe&species=quatuorlineata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Elaphe_quatuorlineata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Elaphe%20quatuorlineata&searchType=species"
      }
    ]
  },
  {
    "id": "leopard-snake",
    "slug": "leopard-snake",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Leopard Snake",
    "scientific": "Zamenis situla",
    "rating": 0,
    "venom": [],
    "note": "Spotted European snake; harmless.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southern Europe",
    "habitat": "Rocky scrub and farmland",
    "diet": "Rodents and lizards",
    "behavior": "Terrestrial; basks by day.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Spotted European snake; harmless.",
    "length": "0.7–1.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/73/Zamenis_situla_181473159.jpg",
    "imageCredit": "Wikimedia / Stephan Kleinfelder (CC0)",
    "countries": [
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Portugal",
      "Spain",
      "United Kingdom"
    ],
    "imagePhotographer": "Stephan Kleinfelder",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Zamenis_situla_181473159.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Stephan Kleinfelder (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Zamenis&species=situla"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Zamenis_situla"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Zamenis%20situla&searchType=species"
      }
    ]
  },
  {
    "id": "grass-snake",
    "slug": "grass-snake",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Grass Snake",
    "scientific": "Natrix natrix",
    "rating": 0,
    "venom": [],
    "note": "Common European grass snake; harmless and often near water.",
    "family": "Natricidae",
    "category": "Natricine",
    "region": "Europe and Western Asia",
    "habitat": "Wetlands, ponds and meadows",
    "diet": "Frogs and fish",
    "behavior": "Semi-aquatic; swims well.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Common European grass snake; harmless and often near water.",
    "length": "0.8–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/349334990/large.jpg",
    "imagePhotographer": "Andreas Eichler",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/349334990",
    "imageCredit": "iNaturalist / Andreas Eichler (CC BY-SA 4.0)",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "(c) Andreas Eichler, some rights reserved (CC BY-SA)",
    "countries": [
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Portugal",
      "Spain",
      "United Kingdom"
    ],
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Natrix&species=natrix"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Natrix_natrix"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Natrix%20natrix&searchType=species"
      }
    ]
  },
  {
    "id": "dice-snake",
    "slug": "dice-snake",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Dice Snake",
    "scientific": "Natrix tessellata",
    "rating": 0,
    "venom": [],
    "note": "Water snake of Europe and Asia; harmless.",
    "family": "Natricidae",
    "category": "Natricine",
    "region": "Europe and Asia",
    "habitat": "Rivers, lakes and wetlands",
    "diet": "Fish",
    "behavior": "Aquatic; excellent swimmer.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Water snake of Europe and Asia; harmless.",
    "length": "0.8–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/767983687/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Portugal",
      "Spain",
      "United Kingdom"
    ],
    "imagePhotographer": "galyna_mykytynets",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/767983687",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) galyna_mykytynets, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Natrix&species=tessellata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Natrix_tessellata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Natrix%20tessellata&searchType=species"
      }
    ]
  },
  {
    "id": "viperine-water-snake",
    "slug": "viperine-water-snake",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Viperine Water Snake",
    "scientific": "Natrix maura",
    "rating": 1,
    "venom": ["Mild venom (Duvernoy's gland)"],
    "note": "Water snake that mimics a viper's pattern; mildly venomous but harmless to humans.",
    "family": "Natricidae",
    "category": "Natricine",
    "region": "Southwestern Europe and Northwest Africa",
    "habitat": "Rivers, ponds and wetlands",
    "diet": "Fish and frogs",
    "behavior": "Aquatic; basks near water.",
    "status": "Mildly venomous",
    "ratingLabel": "Low reported human effect",
    "profile": "Water snake that mimics a viper's pattern; mildly venomous but harmless to humans.",
    "length": "0.7–1.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d5/Natrix_maura_-_tongue_out.jpg",
    "imageCredit": "Wikimedia / 5snake5 (CC0)",
    "countries": [
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Portugal",
      "Spain",
      "United Kingdom"
    ],
    "imagePhotographer": "5snake5",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Natrix_maura_-_tongue_out.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "5snake5 (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Natrix&species=maura"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Natrix_maura"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Natrix%20maura&searchType=species"
      }
    ]
  },
  {
    "id": "barred-grass-snake",
    "slug": "barred-grass-snake",
    "continents": [
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Barred Grass Snake",
    "scientific": "Natrix helvetica",
    "rating": 0,
    "venom": [],
    "note": "Grass snake of Western Europe; harmless.",
    "family": "Natricidae",
    "category": "Natricine",
    "region": "Western Europe",
    "habitat": "Wetlands and meadows",
    "diet": "Frogs and fish",
    "behavior": "Semi-aquatic.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Grass snake of Western Europe; harmless.",
    "length": "0.8–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/37/AD2009Aug07_Natrix_helvetica_01.jpg",
    "imageCredit": "Wikimedia / Bernie (Public domain)",
    "countries": [
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Portugal",
      "Spain",
      "United Kingdom"
    ],
    "imagePhotographer": "Bernie",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:AD2009Aug07_Natrix_helvetica_01.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:AD2009Aug07_Natrix_helvetica_01.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Bernie (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Natrix&species=helvetica"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Natrix_helvetica"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Natrix%20helvetica&searchType=species"
      }
    ]
  },
  {
    "id": "northern-water-snake",
    "slug": "northern-water-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Northern Water Snake",
    "scientific": "Nerodia sipedon",
    "rating": 0,
    "venom": [],
    "note": "Common North American water snake; harmless but defensive.",
    "family": "Natricidae",
    "category": "Natricine",
    "region": "North America",
    "habitat": "Lakes, rivers and wetlands",
    "diet": "Fish and frogs",
    "behavior": "Aquatic; basks on logs.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Common North American water snake; harmless but defensive.",
    "length": "0.6–1.1 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/f1/Nerodia_sipedon_sipedon_286321546.jpg",
    "imageCredit": "Wikimedia / Yann Kemper (CC0)",
    "countries": [
      "Canada",
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Yann Kemper",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Nerodia_sipedon_sipedon_286321546.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Yann Kemper (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Nerodia&species=sipedon"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Nerodia_sipedon"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Nerodia%20sipedon&searchType=species"
      }
    ]
  },
  {
    "id": "brown-water-snake",
    "slug": "brown-water-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Brown Water Snake",
    "scientific": "Nerodia taxispilota",
    "rating": 0,
    "venom": [],
    "note": "Large water snake of the southeastern United States.",
    "family": "Natricidae",
    "category": "Natricine",
    "region": "Southeastern United States",
    "habitat": "Rivers and swamps",
    "diet": "Fish",
    "behavior": "Aquatic; basks in trees.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Large water snake of the southeastern United States.",
    "length": "0.9–1.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/37/Brown_watersnake_reptile_nerodia_taxispilota.jpg",
    "imageCredit": "Wikimedia / U.S. Fish and Wildlife Service (Public domain)",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "U.S. Fish and Wildlife Service",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Brown_watersnake_reptile_nerodia_taxispilota.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Brown_watersnake_reptile_nerodia_taxispilota.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "http://www.public-domain-image.com/public-domain-images-pictures-free-stock-photos/fauna-animals-public-domain-images-pictures/reptiles-and-amphibians-public-domain-images-pictures/snakes-pictures/brown-watersnake-reptile-nerodia-taxispilota.jpg",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Nerodia&species=taxispilota"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Nerodia_taxispilota"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Nerodia%20taxispilota&searchType=species"
      }
    ]
  },
  {
    "id": "banded-water-snake",
    "slug": "banded-water-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Banded Water Snake",
    "scientific": "Nerodia fasciata",
    "rating": 0,
    "venom": [],
    "note": "Banded water snake of the southeastern United States.",
    "family": "Natricidae",
    "category": "Natricine",
    "region": "Southeastern United States",
    "habitat": "Wetlands and swamps",
    "diet": "Fish and frogs",
    "behavior": "Aquatic; basks near water.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Banded water snake of the southeastern United States.",
    "length": "0.6–1.0 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/04/Nerodia_fasciata_CDC.png",
    "imageCredit": "Wikimedia / John Willson (CDC PHIL) (Public domain)",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "John Willson (CDC PHIL)",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Nerodia_fasciata_CDC.png",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Nerodia_fasciata_CDC.png",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "John Willson (CDC PHIL) (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Nerodia&species=fasciata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Nerodia_fasciata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Nerodia%20fasciata&searchType=species"
      }
    ]
  },
  {
    "id": "red-banded-snake",
    "slug": "red-banded-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category); GBIF Backbone",
    "verifiedAt": "2026-12-02",
    "name": "Red-banded Snake",
    "scientific": "Lycodon rufozonatus",
    "rating": 0,
    "venom": [],
    "note": "Red-banded wolf snake of East Asia; harmless.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "East Asia",
    "habitat": "Forest, farmland and villages",
    "diet": "Lizards and small rodents",
    "behavior": "Nocturnal; climbs walls.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Red-banded wolf snake of East Asia; harmless.",
    "length": "0.7–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/39/Lycodon_rufozonatus_2784692.jpg",
    "imageCredit": "Wikimedia / Kim, Hyun-tae (CC BY 4.0)",
    "countries": [
      "China",
      "Japan",
      "South Korea",
      "Taiwan"
    ],
    "imagePhotographer": "Kim, Hyun-tae",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Lycodon_rufozonatus_2784692.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "https://www.inaturalist.org/photos/2784692",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Lycodon&species=rufozonatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Lycodon_rufozonatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Lycodon%20rufozonatus&searchType=species"
      }
    ]
  },
  {
    "id": "house-wolf-snake",
    "slug": "house-wolf-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "House Wolf Snake",
    "scientific": "Lycodon capucinus",
    "rating": 0,
    "venom": [],
    "note": "Small wolf snake often found in houses across Southeast Asia.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeast Asia",
    "habitat": "Houses, gardens and forest edges",
    "diet": "Lizards and geckos",
    "behavior": "Nocturnal; climbs walls.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Small wolf snake often found in houses across Southeast Asia.",
    "length": "0.4–0.7 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/f2/Lycodon_capucinus.jpg",
    "imageCredit": "Wikimedia / Mark O’Shea (CC BY 3.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Mark O’Shea",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Lycodon_capucinus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Kaiser H, Carvalho V, Ceballos J, Freed P, Heacox S, Lester B, Richards S, Trainor C, Sanchez C, O’Shea M (2011). \"The herpetofauna of Timor-Leste: a first report\". ZooKeys 109: 19--86. Pensoft Publishers. DOI:10.3897/zookeys.109.1439. PMID 21852932. PMC: 3118819.",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Lycodon&species=capucinus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Lycodon_capucinus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Lycodon%20capucinus&searchType=species"
      }
    ],
    "altNames": [
      "Common House Snake"
    ]
  },
  {
    "id": "malayan-wolf-snake",
    "slug": "malayan-wolf-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category); GBIF Backbone",
    "verifiedAt": "2026-12-02",
    "name": "Malayan Wolf Snake",
    "scientific": "Lycodon subcinctus",
    "rating": 0,
    "venom": [],
    "note": "Banded wolf snake of Southeast Asia; harmless.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeast Asia",
    "habitat": "Forest and farmland",
    "diet": "Lizards",
    "behavior": "Nocturnal; secretive.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Banded wolf snake of Southeast Asia; harmless.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/f5/COLLECTIE_TROPENMUSEUM_Volwassen_Lycodon_subcinctus_ongevaarlijk_TMnr_10006443.jpg",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageCredit": "Wikimedia (CC BY-SA 3.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imageSource": "https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_Volwassen_Lycodon_subcinctus_ongevaarlijk_TMnr_10006443.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Collectie Wereldmuseum (v/h Tropenmuseum), part of the National Museum of World Cultures",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Lycodon&species=subcinctus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Lycodon_subcinctus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Lycodon%20subcinctus&searchType=species"
      }
    ]
  },
  {
    "id": "indian-wolf-snake",
    "slug": "indian-wolf-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Indian Wolf Snake",
    "scientific": "Lycodon jara",
    "rating": 0,
    "venom": [],
    "note": "Wolf snake of South Asia; harmless.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South Asia",
    "habitat": "Forest and farmland",
    "diet": "Lizards",
    "behavior": "Nocturnal; secretive.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Wolf snake of South Asia; harmless.",
    "length": "0.4–0.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/855130/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Anirban Chaudhuri",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/855130",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) Anirban Chaudhuri, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Lycodon&species=jara"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Lycodon_jara"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Lycodon%20jara&searchType=species"
      }
    ]
  },
  {
    "id": "common-kukri-snake",
    "slug": "common-kukri-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Common Kukri Snake",
    "scientific": "Oligodon arnensis",
    "rating": 0,
    "venom": [],
    "note": "Kukri snake with curved rear teeth for cutting reptile eggs.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South Asia",
    "habitat": "Forest, farmland and villages",
    "diet": "Lizards and reptile eggs",
    "behavior": "Nocturnal; secretive.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Kukri snake with curved rear teeth for cutting reptile eggs.",
    "length": "0.4–0.7 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a1/Banded_Kukri_Snake_Oligodon_arnensis_by_Dr._Raju_Kasambe_DSCN9077_%282%29.jpg",
    "imageCredit": "Wikimedia / Dr. Raju Kasambe (CC BY-SA 4.0)",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Dr. Raju Kasambe",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Banded_Kukri_Snake_Oligodon_arnensis_by_Dr._Raju_Kasambe_DSCN9077_(2).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Dr. Raju Kasambe (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Oligodon&species=arnensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Oligodon_arnensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Oligodon%20arnensis&searchType=species"
      }
    ],
    "bangla": "কুকরি সাপ"
  },
  {
    "id": "russells-kukri-snake",
    "slug": "russells-kukri-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Russell's Kukri Snake",
    "scientific": "Oligodon taeniolatus",
    "rating": 0,
    "venom": [],
    "note": "Small kukri snake of South Asia.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "South Asia",
    "habitat": "Scrub and farmland",
    "diet": "Lizards and eggs",
    "behavior": "Nocturnal; burrows.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Small kukri snake of South Asia.",
    "length": "0.3–0.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d2/Oligodon_taeniolatus_2.JPG",
    "imageCredit": "Wikimedia / Dhaval Momaya (CC BY-SA 3.0)",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Dhaval Momaya",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Oligodon_taeniolatus_2.JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "D momaya at English Wikipedia",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Oligodon&species=taeniolatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Oligodon_taeniolatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Oligodon%20taeniolatus&searchType=species"
      }
    ]
  },
  {
    "id": "striped-kukri-snake",
    "slug": "striped-kukri-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Striped Kukri Snake",
    "scientific": "Oligodon octolineatus",
    "rating": 0,
    "venom": [],
    "note": "Striped kukri snake of Southeast Asia.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeast Asia",
    "habitat": "Forest and farmland",
    "diet": "Lizards and eggs",
    "behavior": "Nocturnal; secretive.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Striped kukri snake of Southeast Asia.",
    "length": "0.4–0.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/bb/Striped_Kukri_Snake_%28Oligodon_octolineatus%29_%286749987741%29.jpg",
    "imageCredit": "Wikimedia / Bernard DUPONT from FRANCE (CC BY-SA 2.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Bernard DUPONT from FRANCE",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Striped_Kukri_Snake_(Oligodon_octolineatus)_(6749987741).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Bernard DUPONT from FRANCE (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Oligodon&species=octolineatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Oligodon_octolineatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Oligodon%20octolineatus&searchType=species"
      }
    ]
  },
  {
    "id": "banded-kukri-snake",
    "slug": "banded-kukri-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Banded Kukri Snake",
    "scientific": "Oligodon fasciolatus",
    "rating": 0,
    "venom": [],
    "note": "Banded kukri snake of Southeast Asia.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Southeast Asia",
    "habitat": "Forest and farmland",
    "diet": "Frogs and lizards",
    "behavior": "Nocturnal; burrows.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Banded kukri snake of Southeast Asia.",
    "length": "0.4–0.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/5e/Banded_Kukri_Snake_%28Oligodon_fasciolatus%29_%287783162238%29.jpg",
    "imageCredit": "Wikimedia / Bernard DUPONT from FRANCE (CC BY-SA 2.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Bernard DUPONT from FRANCE",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Banded_Kukri_Snake_(Oligodon_fasciolatus)_(7783162238).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Banded Kukri Snake (Oligodon fasciolatus)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Oligodon&species=fasciolatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Oligodon_fasciolatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Oligodon%20fasciolatus&searchType=species"
      }
    ]
  },
  {
    "id": "sunbeam-snake",
    "slug": "sunbeam-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Sunbeam Snake",
    "scientific": "Xenopeltis unicolor",
    "rating": 0,
    "venom": [],
    "note": "Iridescent sunbeam snake of Southeast Asia; harmless burrower.",
    "family": "Xenopeltidae",
    "category": "Sunbeam snake",
    "region": "Southeast Asia",
    "habitat": "Forest, farmland and wetlands",
    "diet": "Frogs, rodents and other snakes",
    "behavior": "Nocturnal and burrowing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Iridescent sunbeam snake of Southeast Asia; harmless burrower.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/ff/Xenopeltis_unicolor_4496527.jpg",
    "imageCredit": "Wikimedia / Scott Loarie (CC0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Scott Loarie",
    "imageLicense": "CC0",
    "imageLicenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Xenopeltis_unicolor_4496527.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Scott Loarie (CC0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Xenopeltis&species=unicolor"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Xenopeltis_unicolor"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Xenopeltis%20unicolor&searchType=species"
      }
    ]
  },
  {
    "id": "javan-file-snake",
    "slug": "javan-file-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Javan File Snake",
    "scientific": "Acrochordus javanicus",
    "rating": 0,
    "venom": [],
    "note": "Aquatic file snake with rough, loose skin; harmless.",
    "family": "Acrochordidae",
    "category": "File snake",
    "region": "Southeast Asia",
    "habitat": "Rivers, ponds and rice fields",
    "diet": "Fish",
    "behavior": "Aquatic; rarely leaves water.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Aquatic file snake with rough, loose skin; harmless.",
    "length": "1.5–2.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/db/AcrochordusJavanicusRooij.jpg",
    "imageCredit": "Wikimedia / Nelly de Rooij (Public domain)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Nelly de Rooij",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:AcrochordusJavanicusRooij.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:AcrochordusJavanicusRooij.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Nelly de Rooij (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Acrochordus&species=javanicus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Acrochordus_javanicus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Acrochordus%20javanicus&searchType=species"
      }
    ],
    "altNames": [
      "Elephant Trunk Snake"
    ]
  },
  {
    "id": "little-file-snake",
    "slug": "little-file-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Little File Snake",
    "scientific": "Acrochordus granulatus",
    "rating": 0,
    "venom": [],
    "note": "Small marine file snake of Indo-Pacific coasts.",
    "family": "Acrochordidae",
    "category": "File snake",
    "region": "Indo-Pacific",
    "habitat": "Coastal waters, estuaries and mangroves",
    "diet": "Fish and crustaceans",
    "behavior": "Aquatic; hunts in shallow water.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Small marine file snake of Indo-Pacific coasts.",
    "length": "0.6–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/f0/Acrochordus_granulatus_14797425.jpg",
    "imageCredit": "Wikimedia / coenobita (CC BY 4.0)",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Japan",
      "Malaysia",
      "Papua New Guinea",
      "Philippines",
      "Thailand"
    ],
    "imagePhotographer": "coenobita",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Acrochordus_granulatus_14797425.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "coenobita (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Acrochordus&species=granulatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Acrochordus_granulatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Acrochordus%20granulatus&searchType=species"
      }
    ]
  },
  {
    "id": "arafura-file-snake",
    "slug": "arafura-file-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Arafura File Snake",
    "scientific": "Acrochordus arafurae",
    "rating": 0,
    "venom": [],
    "note": "Large aquatic file snake of northern Australia and New Guinea.",
    "family": "Acrochordidae",
    "category": "File snake",
    "region": "Northern Australia and New Guinea",
    "habitat": "Rivers and billabongs",
    "diet": "Fish",
    "behavior": "Aquatic; rarely leaves water.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Large aquatic file snake of northern Australia and New Guinea.",
    "length": "1.5–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/da/Arafura_File_Snake_%28Acrochordus_arafurae%29_%288851310937%29.jpg",
    "imageCredit": "Wikimedia / Matt from Melbourne, Australia (CC BY 2.0)",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "Matt from Melbourne, Australia",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Arafura_File_Snake_(Acrochordus_arafurae)_(8851310937).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Matt from Melbourne, Australia (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Acrochordus&species=arafurae"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Acrochordus_arafurae"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Acrochordus%20arafurae&searchType=species"
      }
    ]
  },
  {
    "id": "dog-faced-water-snake",
    "slug": "dog-faced-water-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Dog-faced Water Snake",
    "scientific": "Cerberus rynchops",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Mildly venomous water snake of Asian mangroves.",
    "family": "Homalopsidae",
    "category": "Water snake",
    "region": "South and Southeast Asia",
    "habitat": "Mangroves, estuaries and mudflats",
    "diet": "Fish and crabs",
    "behavior": "Aquatic; hunts in mud.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Mildly venomous water snake of Asian mangroves.",
    "length": "0.7–1.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/4d/Cerberus_rynchops_Andamans.jpg",
    "imageCredit": "Wikimedia / Swati Sidhu (CC BY-SA 4.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Swati Sidhu",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Cerberus_rynchops_Andamans.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Swati Sidhu (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Cerberus&species=rynchops"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Cerberus_rynchops"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Cerberus%20rynchops&searchType=species"
      }
    ]
  },
  {
    "id": "puff-faced-water-snake",
    "slug": "puff-faced-water-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Puff-faced Water Snake",
    "scientific": "Homalopsis buccata",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Mildly venomous water snake that puffs up its neck when threatened.",
    "family": "Homalopsidae",
    "category": "Water snake",
    "region": "Southeast Asia",
    "habitat": "Rivers, ponds and rice fields",
    "diet": "Fish and frogs",
    "behavior": "Aquatic; nocturnal hunter.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Mildly venomous water snake that puffs up its neck when threatened.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/769766638/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "doditism",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/769766638",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) doditism, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Homalopsis&species=buccata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Homalopsis_buccata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Homalopsis%20buccata&searchType=species"
      }
    ]
  },
  {
    "id": "banded-mangrove-snake",
    "slug": "banded-mangrove-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Banded Mangrove Snake",
    "scientific": "Myron richardsonii",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Mildly venomous mangrove snake of northern Australia.",
    "family": "Homalopsidae",
    "category": "Water snake",
    "region": "Northern Australia and New Guinea",
    "habitat": "Mangroves and estuaries",
    "diet": "Fish",
    "behavior": "Aquatic; hunts in shallow water.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Mildly venomous mangrove snake of northern Australia.",
    "length": "0.5–0.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/611333064/large.jpg",
    "imageCredit": "iNaturalist / Kjell Hensen (CC BY-NC 4.0)",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "Kjell Hensen",
    "imageLicense": "CC BY-NC 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-nc/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/611333064",
    "mediaType": "photo",
    "imageReuse": "noncommercial-only",
    "imageModification": "allowed",
    "imageAttribution": "(c) Kjell Hensen, some rights reserved (CC BY-NC)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Myron&species=richardsonii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Myron_richardsonii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Myron%20richardsonii&searchType=species"
      }
    ]
  },
  {
    "id": "common-mock-viper",
    "slug": "common-mock-viper",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Common Mock Viper",
    "scientific": "Psammodynastes pictus",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Small mock viper of Southeast Asia; mild venom.",
    "family": "Pseudaspididae",
    "category": "Colubrid",
    "region": "Southeast Asia",
    "habitat": "Forest and farmland",
    "diet": "Lizards and frogs",
    "behavior": "Terrestrial; mimics a viper's stance.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Small mock viper of Southeast Asia; mild venom.",
    "length": "0.4–0.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c3/Psammodynastes_pictus_-_Sarawak_-_Shreeram_M_V.jpg",
    "imageCredit": "Wikimedia / Mvshreeram (CC BY-SA 4.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Mvshreeram",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Psammodynastes_pictus_-_Sarawak_-_Shreeram_M_V.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Mvshreeram (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Psammodynastes&species=pictus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Psammodynastes_pictus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Psammodynastes%20pictus&searchType=species"
      }
    ]
  },
  {
    "id": "montpellier-snake",
    "slug": "montpellier-snake",
    "continents": [
      "Africa",
      "Asia",
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Montpellier Snake",
    "scientific": "Malpolon monspessulanus",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Large rear-fanged snake of the Mediterranean; mild venom.",
    "family": "Psammophiidae",
    "category": "Colubrid",
    "region": "Mediterranean Europe and North Africa",
    "habitat": "Scrub, rocky hills and farmland",
    "diet": "Lizards, rodents and birds",
    "behavior": "Diurnal and fast-moving.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Large rear-fanged snake of the Mediterranean; mild venom.",
    "length": "1.2–1.8 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/be/Malpolon_monspessulanus_266904027.jpg",
    "imageCredit": "Wikimedia / Samuel GUIRAUDOU (CC BY 4.0)",
    "countries": [
      "Algeria",
      "Egypt",
      "France",
      "Germany",
      "Greece",
      "Italy",
      "Libya",
      "Morocco",
      "Portugal",
      "Spain",
      "Tunisia",
      "Turkey",
      "United Kingdom"
    ],
    "imagePhotographer": "Samuel GUIRAUDOU",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Malpolon_monspessulanus_266904027.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Samuel GUIRAUDOU (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Malpolon&species=monspessulanus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Malpolon_monspessulanus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Malpolon%20monspessulanus&searchType=species"
      }
    ]
  },
  {
    "id": "olive-grass-snake",
    "slug": "olive-grass-snake",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Olive Grass Snake",
    "scientific": "Psammophis phillipsii",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Fast African sand snake with mild venom.",
    "family": "Psammophiidae",
    "category": "Colubrid",
    "region": "Sub-Saharan Africa",
    "habitat": "Savanna and grassland",
    "diet": "Lizards and rodents",
    "behavior": "Diurnal and very fast.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Fast African sand snake with mild venom.",
    "length": "1.0–1.5 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/29/Psammophis_phillipsii_Olive_Grass_Racer_2.jpg",
    "imageCredit": "Wikimedia / https://www.inaturalist.org/people/davehb (CC BY 4.0)",
    "countries": [
      "Angola",
      "Botswana",
      "Cameroon",
      "DR Congo",
      "Ethiopia",
      "Ghana",
      "Kenya",
      "Mozambique",
      "Namibia",
      "Nigeria",
      "South Africa",
      "Tanzania",
      "Uganda",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "https://www.inaturalist.org/people/davehb",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Psammophis_phillipsii_Olive_Grass_Racer_2.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "https://www.inaturalist.org/people/davehb (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Psammophis&species=phillipsii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Psammophis_phillipsii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Psammophis%20phillipsii&searchType=species"
      }
    ]
  },
  {
    "id": "schokari-sand-snake",
    "slug": "schokari-sand-snake",
    "continents": [
      "Africa",
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Schokari Sand Snake",
    "scientific": "Psammophis schokari",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Sand snake of North Africa and the Middle East.",
    "family": "Psammophiidae",
    "category": "Colubrid",
    "region": "North Africa and Middle East",
    "habitat": "Desert and scrub",
    "diet": "Lizards",
    "behavior": "Diurnal and fast-moving.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Sand snake of North Africa and the Middle East.",
    "length": "1.0–1.4 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/90/Psammophis_schokari_5.jpg",
    "imageCredit": "Wikimedia / Bikerhiker75 (CC BY-SA 4.0)",
    "countries": [
      "Algeria",
      "Egypt",
      "Israel",
      "Jordan",
      "Libya",
      "Morocco",
      "Oman",
      "Saudi Arabia",
      "Tunisia",
      "United Arab Emirates",
      "Yemen"
    ],
    "imagePhotographer": "Bikerhiker75",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Psammophis_schokari_5.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Bikerhiker75 (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Psammophis&species=schokari"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Psammophis_schokari"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Psammophis%20schokari&searchType=species"
      }
    ]
  },
  {
    "id": "fork-marked-sand-snake",
    "slug": "fork-marked-sand-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Fork-marked Sand Snake",
    "scientific": "Psammophis leithii",
    "rating": 2,
    "venom": [
      "Neurotoxic"
    ],
    "note": "Sand snake of South Asia and the Middle East.",
    "family": "Psammophiidae",
    "category": "Colubrid",
    "region": "South Asia and Middle East",
    "habitat": "Dry scrub and desert",
    "diet": "Lizards",
    "behavior": "Diurnal and fast.",
    "status": "Mildly venomous",
    "ratingLabel": "Usually limited effects",
    "profile": "Sand snake of South Asia and the Middle East.",
    "length": "0.8–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/121496994/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Israel",
      "Jordan",
      "Nepal",
      "Oman",
      "Pakistan",
      "Saudi Arabia",
      "Sri Lanka",
      "United Arab Emirates",
      "Yemen"
    ],
    "imagePhotographer": "viraljoshi",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/121496994",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) viraljoshi, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Psammophis&species=leithii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Psammophis_leithii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Psammophis%20leithii&searchType=species"
      }
    ]
  },
  {
    "id": "egg-eating-snake",
    "slug": "egg-eating-snake",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Egg-eating Snake",
    "scientific": "Dasypeltis medici",
    "rating": 0,
    "venom": [],
    "note": "African egg-eating snake that swallows birds' eggs whole.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "East and Southern Africa",
    "habitat": "Woodland and savanna",
    "diet": "Birds' eggs",
    "behavior": "Arboreal; climbs trees for nests.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "African egg-eating snake that swallows birds' eggs whole.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/8f/Dasypeltis_medici.jpg",
    "imageCredit": "Wikimedia / Giovanni Giuseppe Bianconi (1809-1878) (Public domain)",
    "countries": [
      "Angola",
      "Botswana",
      "Mozambique",
      "Namibia",
      "South Africa",
      "Zambia",
      "Zimbabwe"
    ],
    "imagePhotographer": "Giovanni Giuseppe Bianconi (1809-1878)",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Dasypeltis_medici.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Dasypeltis_medici.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Giovanni Giuseppe Bianconi (1809-1878) (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Dasypeltis&species=medici"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Dasypeltis_medici"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Dasypeltis%20medici&searchType=species"
      }
    ]
  },
  {
    "id": "montane-egg-eating-snake",
    "slug": "montane-egg-eating-snake",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Montane Egg-eating Snake",
    "scientific": "Dasypeltis atra",
    "rating": 0,
    "venom": [],
    "note": "Dark egg-eating snake of East African mountains.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "East Africa",
    "habitat": "Montane forest",
    "diet": "Birds' eggs",
    "behavior": "Arboreal; climbs for nests.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Dark egg-eating snake of East African mountains.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2b/Dasypeltis_atra5.jpg",
    "imageCredit": "Wikimedia / The original uploader was Dawson at English Wikipedia. (CC BY-SA 2.5)",
    "countries": [
      "Ethiopia",
      "Kenya",
      "Tanzania",
      "Uganda"
    ],
    "imagePhotographer": "The original uploader was Dawson at English Wikipedia.",
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Dasypeltis_atra5.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "The original uploader was Dawson at English Wikipedia. (CC BY-SA 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Dasypeltis&species=atra"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Dasypeltis_atra"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Dasypeltis%20atra&searchType=species"
      }
    ]
  },
  {
    "id": "common-slug-snake",
    "slug": "common-slug-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Common Slug Snake",
    "scientific": "Pareas carinatus",
    "rating": 0,
    "venom": [],
    "note": "Slug-eating snake of Southeast Asia; harmless.",
    "family": "Pareidae",
    "category": "Slug snake",
    "region": "Southeast Asia",
    "habitat": "Rainforest",
    "diet": "Slugs and snails",
    "behavior": "Arboreal and nocturnal.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Slug-eating snake of Southeast Asia; harmless.",
    "length": "0.4–0.6 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b6/Pareas_carinatus_66506467.jpg",
    "imageCredit": "Wikimedia / nmoorhatch (CC BY 4.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "nmoorhatch",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Pareas_carinatus_66506467.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "nmoorhatch (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pareas&species=carinatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pareas_carinatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pareas%20carinatus&searchType=species"
      }
    ]
  },
  {
    "id": "white-spotted-slug-snake",
    "slug": "white-spotted-slug-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "White-spotted Slug Snake",
    "scientific": "Pareas margaritophorus",
    "rating": 0,
    "venom": [],
    "note": "Small slug snake of Southeast Asia.",
    "family": "Pareidae",
    "category": "Slug snake",
    "region": "Southeast Asia",
    "habitat": "Forest and gardens",
    "diet": "Slugs and snails",
    "behavior": "Nocturnal; climbs shrubs.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Small slug snake of Southeast Asia.",
    "length": "0.3–0.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/769660114/large.jpg",
    "imageCredit": "iNaturalist / cello caruso-turiello (CC BY 4.0)",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "cello caruso-turiello",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/769660114",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) cello caruso-turiello, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pareas&species=margaritophorus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pareas_margaritophorus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pareas%20margaritophorus&searchType=species"
      }
    ]
  },
  {
    "id": "brahminy-worm-snake",
    "slug": "brahminy-worm-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Brahminy Worm Snake",
    "scientific": "Indotyphlops albiceps",
    "rating": 0,
    "venom": [],
    "note": "Tiny blind snake of South Asia; harmless burrower.",
    "family": "Typhlopidae",
    "category": "Blind snake",
    "region": "South Asia",
    "habitat": "Soil, leaf litter and gardens",
    "diet": "Ant and termite larvae",
    "behavior": "Burrowing; lives underground.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Tiny blind snake of South Asia; harmless burrower.",
    "length": "0.1–0.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/bb/Indotyphlops_albiceps_in_Hong_Kong_175390890.jpg",
    "imageCredit": "Wikimedia / Lawrence Hylton (CC BY 4.0)",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "imagePhotographer": "Lawrence Hylton",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Indotyphlops_albiceps_in_Hong_Kong_175390890.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Lawrence Hylton (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Indotyphlops&species=albiceps"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Indotyphlops_albiceps"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Indotyphlops%20albiceps&searchType=species"
      }
    ]
  },
  {
    "id": "flowerpot-snake",
    "slug": "flowerpot-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Flowerpot Snake",
    "scientific": "Indotyphlops pammeces",
    "rating": 0,
    "venom": [],
    "note": "Tiny blind snake often found in flowerpots and gardens.",
    "family": "Typhlopidae",
    "category": "Blind snake",
    "region": "South Asia",
    "habitat": "Soil and gardens",
    "diet": "Ant and termite larvae",
    "behavior": "Burrowing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Tiny blind snake often found in flowerpots and gardens.",
    "length": "0.1–0.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "countries": [
      "Bangladesh",
      "Bhutan",
      "India",
      "Nepal",
      "Pakistan",
      "Sri Lanka"
    ],
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Indotyphlops&species=pammeces"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Indotyphlops_pammeces"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Indotyphlops%20pammeces&searchType=species"
      }
    ]
  },
  {
    "id": "common-blind-snake",
    "slug": "common-blind-snake",
    "continents": [
      "Asia",
      "Europe"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "requires expert review",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Common Blind Snake",
    "scientific": "Typhlops vermicularis",
    "rating": 0,
    "venom": [],
    "note": "European blind snake; harmless and worm-like.",
    "family": "Typhlopidae",
    "category": "Blind snake",
    "region": "Southern Europe and Middle East",
    "habitat": "Soil and rocky ground",
    "diet": "Ant and termite larvae",
    "behavior": "Burrowing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "European blind snake; harmless and worm-like.",
    "length": "0.2–0.3 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c6/Typhlops_vermicularis_9.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "France",
      "Germany",
      "Greece",
      "Israel",
      "Italy",
      "Jordan",
      "Oman",
      "Portugal",
      "Saudi Arabia",
      "Spain",
      "United Arab Emirates",
      "United Kingdom",
      "Yemen"
    ],
    "imagePhotographer": "ImagesFromBulgaria.com",
    "imageLicense": "CC BY 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Typhlops_vermicularis_9.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "ImagesFromBulgaria.com (CC BY 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Typhlops&species=vermicularis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Typhlops_vermicularis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Typhlops%20vermicularis&searchType=species"
      }
    ],
    "altNames": [
      "European Blind Snake"
    ]
  },
  {
    "id": "texas-blind-snake",
    "slug": "texas-blind-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Texas Blind Snake",
    "scientific": "Rena dulcis",
    "rating": 0,
    "venom": [],
    "note": "Tiny blind snake of Texas and Mexico.",
    "family": "Leptotyphlopidae",
    "category": "Thread snake",
    "region": "Texas and Mexico",
    "habitat": "Soil and leaf litter",
    "diet": "Ant and termite larvae",
    "behavior": "Burrowing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Tiny blind snake of Texas and Mexico.",
    "length": "0.2–0.3 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/766506347/large.jpg",
    "imageCredit": "iNaturalist / Evan A Miller (CC BY 4.0)",
    "countries": [
      "Mexico"
    ],
    "imagePhotographer": "Evan A Miller",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/766506347",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) Evan A Miller, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Rena&species=dulcis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Rena_dulcis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Rena%20dulcis&searchType=species"
      }
    ],
    "altNames": [
      "Plains Blind Snake"
    ]
  },
  {
    "id": "western-threadsnake",
    "slug": "western-threadsnake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Western Threadsnake",
    "scientific": "Rena humilis",
    "rating": 0,
    "venom": [],
    "note": "Tiny threadsnake of the southwestern United States.",
    "family": "Leptotyphlopidae",
    "category": "Thread snake",
    "region": "Southwestern United States",
    "habitat": "Desert soil and leaf litter",
    "diet": "Ant and termite larvae",
    "behavior": "Burrowing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Tiny threadsnake of the southwestern United States.",
    "length": "0.2–0.3 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/715091328/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "United States"
    ],
    "imagePhotographer": "dark_l0rd2",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/715091328",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) dark_l0rd2, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Rena&species=humilis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Rena_humilis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Rena%20humilis&searchType=species"
      }
    ]
  },
  {
    "id": "shield-tail-snake",
    "slug": "shield-tail-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Shield-tail Snake",
    "scientific": "Uropeltis ceylanica",
    "rating": 0,
    "venom": [],
    "note": "Burrowing shield-tail snake of southern India.",
    "family": "Uropeltidae",
    "category": "Shield-tail",
    "region": "Southern India",
    "habitat": "Forest soil and leaf litter",
    "diet": "Earthworms",
    "behavior": "Burrowing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Burrowing shield-tail snake of southern India.",
    "length": "0.3–0.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/747286651/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "India"
    ],
    "imagePhotographer": "muscicapa",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/747286651",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "(c) muscicapa, some rights reserved (CC BY-SA)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Uropeltis&species=ceylanica"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Uropeltis_ceylanica"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Uropeltis%20ceylanica&searchType=species"
      }
    ]
  },
  {
    "id": "red-earth-snake",
    "slug": "red-earth-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Red Earth Snake",
    "scientific": "Teretrurus sanguineus",
    "rating": 0,
    "venom": [],
    "note": "Small burrowing snake of India's Western Ghats.",
    "family": "Uropeltidae",
    "category": "Shield-tail",
    "region": "Western Ghats, India",
    "habitat": "Montane forest soil",
    "diet": "Earthworms",
    "behavior": "Burrowing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Small burrowing snake of India's Western Ghats.",
    "length": "0.2–0.3 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/580012992/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "India"
    ],
    "imagePhotographer": "John Sullivan",
    "imageLicense": "CC BY-NC 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-nc/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/580012992",
    "mediaType": "photo",
    "imageReuse": "noncommercial-only",
    "imageModification": "allowed",
    "imageAttribution": "(c) John Sullivan, some rights reserved (CC BY-NC), uploaded by John Sullivan",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Teretrurus&species=sanguineus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Teretrurus_sanguineus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Teretrurus%20sanguineus&searchType=species"
      }
    ]
  },
  {
    "id": "mexican-burrowing-python",
    "slug": "mexican-burrowing-python",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Mexican Burrowing Python",
    "scientific": "Loxocemus bicolor",
    "rating": 0,
    "venom": [],
    "note": "Burrowing python of Mexico and Central America; harmless.",
    "family": "Loxocemidae",
    "category": "Burrowing python",
    "region": "Mexico and Central America",
    "habitat": "Dry forest and scrub",
    "diet": "Rodents and lizards",
    "behavior": "Nocturnal and burrowing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Burrowing python of Mexico and Central America; harmless.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/1e/Loxocemus_bicolor.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Belize",
      "Costa Rica",
      "Guatemala",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama"
    ],
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Loxocemus_bicolor.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Author not recorded in Wikimedia Commons metadata (CC BY-SA 2.5); attribution via the file page: https://commons.wikimedia.org/wiki/File:Loxocemus_bicolor.jpg",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Loxocemus&species=bicolor"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Loxocemus_bicolor"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Loxocemus%20bicolor&searchType=species"
      }
    ]
  },
  {
    "id": "south-american-pipe-snake",
    "slug": "south-american-pipe-snake",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "South American Pipe Snake",
    "scientific": "Anilius scytale",
    "rating": 0,
    "venom": [],
    "note": "Red-and-black pipe snake of the Amazon; harmless burrower.",
    "family": "Aniliidae",
    "category": "Pipe snake",
    "region": "Amazon Basin",
    "habitat": "Rainforest soil and leaf litter",
    "diet": "Worms, eels and small snakes",
    "behavior": "Burrowing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Red-and-black pipe snake of the Amazon; harmless burrower.",
    "length": "0.6–0.9 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2c/Anilius_scytale.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "Peru",
      "Venezuela"
    ],
    "imagePhotographer": "DuSantos",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Anilius_scytale.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "DuSantos (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Anilius&species=scytale"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Anilius_scytale"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Anilius%20scytale&searchType=species"
      }
    ]
  },
  {
    "id": "olive-python",
    "slug": "olive-python",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Olive Python",
    "scientific": "Liasis olivaceus",
    "rating": 0,
    "venom": [],
    "note": "Large Australian python; harmless constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Northern and Western Australia",
    "habitat": "Rocky hills, woodland and waterholes",
    "diet": "Wallabies, birds and reptiles",
    "behavior": "Terrestrial; often near water.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Large Australian python; harmless constrictor.",
    "length": "2.5–4.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/43/Liasis_olivaceous_%28Gracie%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "AussieLegend",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Liasis_olivaceous_(Gracie).jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Liasis_olivaceous_(Gracie).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "AussieLegend (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Liasis&species=olivaceus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Liasis_olivaceus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Liasis%20olivaceus&searchType=species"
      }
    ]
  },
  {
    "id": "water-python",
    "slug": "water-python",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Water Python",
    "scientific": "Liasis fuscus",
    "rating": 0,
    "venom": [],
    "note": "Water python of northern Australia; harmless.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Northern Australia and New Guinea",
    "habitat": "Wetlands, rivers and floodplains",
    "diet": "Birds, rodents and fish",
    "behavior": "Semi-aquatic.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Water python of northern Australia; harmless.",
    "length": "2.0–3.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2d/A_beautiful_Face_Australia_Zoo-6_%289129044931%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "Sheba_Also 43,000 photos",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:A_beautiful_Face_Australia_Zoo-6_(9129044931).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Sheba_Also 43,000 photos (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Liasis&species=fuscus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Liasis_fuscus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Liasis%20fuscus&searchType=species"
      }
    ]
  },
  {
    "id": "amethystine-python",
    "slug": "amethystine-python",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Amethystine Python",
    "scientific": "Simalia amethistina",
    "rating": 0,
    "venom": [],
    "note": "One of the world's largest pythons; harmless constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "New Guinea and northern Australia",
    "habitat": "Rainforest and woodland",
    "diet": "Wallabies, birds and bats",
    "behavior": "Terrestrial and climbing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "One of the world's largest pythons; harmless constrictor.",
    "length": "3.0–5.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/e8/High-Yellow_Sorong_Amethystine_Scrub_Python.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "Mike from Canada",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:High-Yellow_Sorong_Amethystine_Scrub_Python.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Mike from Canada (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Simalia&species=amethistina"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Simalia_amethistina"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Simalia%20amethistina&searchType=species"
      }
    ]
  },
  {
    "id": "childrens-python",
    "slug": "childrens-python",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Children's Python",
    "scientific": "Antaresia childreni",
    "rating": 0,
    "venom": [],
    "note": "Small Australian python; harmless and popular in captivity.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Northern Australia",
    "habitat": "Rocky hills and woodland",
    "diet": "Lizards, frogs and rodents",
    "behavior": "Nocturnal; shelters in rock crevices.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Small Australian python; harmless and popular in captivity.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/766865273/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "third_silence_photo",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/766865273",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "(c) third_silence_photo, some rights reserved (CC BY-SA)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Antaresia&species=childreni"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Antaresia_childreni"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Antaresia%20childreni&searchType=species"
      }
    ]
  },
  {
    "id": "spotted-python",
    "slug": "spotted-python",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Spotted Python",
    "scientific": "Antaresia maculosa",
    "rating": 0,
    "venom": [],
    "note": "Spotted python of eastern Australia; harmless.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Eastern Australia",
    "habitat": "Rocky woodland and caves",
    "diet": "Rodents, bats and lizards",
    "behavior": "Nocturnal; shelters in caves.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Spotted python of eastern Australia; harmless.",
    "length": "0.8–1.2 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/764461691/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "duffelbag",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/764461691",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) duffelbag, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Antaresia&species=maculosa"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Antaresia_maculosa"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Antaresia%20maculosa&searchType=species"
      }
    ]
  },
  {
    "id": "stimsons-python",
    "slug": "stimsons-python",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "requires expert review",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Stimson's Python",
    "scientific": "Antaresia stimsoni",
    "rating": 0,
    "venom": [],
    "note": "Small desert python of Australia; harmless.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Australia",
    "habitat": "Arid rocky areas and spinifex",
    "diet": "Lizards and rodents",
    "behavior": "Nocturnal; shelters in rocks.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Small desert python of Australia; harmless.",
    "length": "0.7–1.1 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "countries": [
      "Australia"
    ],
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/01/Antaresia_stimsoni.jpg",
    "imageCredit": "Wikimedia",
    "imagePhotographer": "Stewart Macdonald (Smacdonald)",
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Antaresia_stimsoni.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Stewart Macdonald (Smacdonald) (CC BY-SA 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Antaresia&species=stimsoni"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Antaresia_stimsoni"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Antaresia%20stimsoni&searchType=species"
      }
    ]
  },
  {
    "id": "bredls-python",
    "slug": "bredls-python",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Bredl's Python",
    "scientific": "Morelia bredli",
    "rating": 0,
    "venom": [],
    "note": "Central Australian carpet python; harmless constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Central Australia",
    "habitat": "Rocky ranges and woodland",
    "diet": "Rodents, birds and bats",
    "behavior": "Terrestrial and climbing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Central Australian carpet python; harmless constrictor.",
    "length": "2.0–3.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/10/Morelia_bredli_6_-_Christopher_Watson.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Christopher Watson (http://www.comebirdwatching.blogspot.com/)",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Morelia_bredli_6_-_Christopher_Watson.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Christopher Watson (http://www.comebirdwatching.blogspot.com/) (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Morelia&species=bredli"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Morelia_bredli"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Morelia%20bredli&searchType=species"
      }
    ],
    "altNames": [
      "Centralian Carpet Python"
    ]
  },
  {
    "id": "blood-python",
    "slug": "blood-python",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Blood Python",
    "scientific": "Python brongersmai",
    "rating": 0,
    "venom": [],
    "note": "Heavy-bodied blood python of Southeast Asia; harmless constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Southeast Asia",
    "habitat": "Swamps, marshes and rice fields",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Heavy-bodied blood python of Southeast Asia; harmless constrictor.",
    "length": "1.5–2.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/94/Python_brongersmai%2C_Brongersma%27s_short-tailed_python.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Cambodia",
      "Indonesia",
      "Laos",
      "Malaysia",
      "Myanmar",
      "Philippines",
      "Singapore",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Rushenb",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Python_brongersmai,_Brongersma%27s_short-tailed_python.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Rushenb (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Python&species=brongersmai"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Python_brongersmai"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Python%20brongersmai&searchType=species"
      }
    ],
    "altNames": [
      "Red Blood Python"
    ]
  },
  {
    "id": "short-tailed-python",
    "slug": "short-tailed-python",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Short-tailed Python",
    "scientific": "Python curtus",
    "rating": 0,
    "venom": [],
    "note": "Short-tailed python of Sumatra and Borneo.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Sumatra and Borneo",
    "habitat": "Swamps and lowland forest",
    "diet": "Rodents",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Short-tailed python of Sumatra and Borneo.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a4/PythonCurtusRooij.jpg",
    "imageCredit": "Wikimedia / Nelly de Rooij (Public domain)",
    "countries": [
      "Indonesia",
      "Malaysia",
      "Singapore",
      "Thailand"
    ],
    "imagePhotographer": "Nelly de Rooij",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:PythonCurtusRooij.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:PythonCurtusRooij.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Nelly de Rooij (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Python&species=curtus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Python_curtus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Python%20curtus&searchType=species"
      }
    ]
  },
  {
    "id": "timor-python",
    "slug": "timor-python",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Timor Python",
    "scientific": "Malayopython timoriensis",
    "rating": 0,
    "venom": [],
    "note": "Python of Timor and nearby islands; harmless constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Timor and Lesser Sunda Islands",
    "habitat": "Forest and scrub",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Python of Timor and nearby islands; harmless constrictor.",
    "length": "1.5–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Vulnerable",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/290197929/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Indonesia",
      "Timor-Leste"
    ],
    "imagePhotographer": "james1203",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/290197929",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) james1203, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Malayopython&species=timoriensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Malayopython_timoriensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Malayopython%20timoriensis&searchType=species"
      }
    ]
  },
  {
    "id": "cuban-boa",
    "slug": "cuban-boa",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Cuban Boa",
    "scientific": "Chilabothrus angulifer",
    "rating": 0,
    "venom": [],
    "note": "Large boa of Cuba; harmless constrictor.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Cuba",
    "habitat": "Forest, caves and farmland",
    "diet": "Rodents, birds and bats",
    "behavior": "Terrestrial and climbing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Large boa of Cuba; harmless constrictor.",
    "length": "3.0–4.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/769935799/large.jpg",
    "imageCredit": "iNaturalist / Viktor Strenada (CC BY 4.0)",
    "countries": [
      "Cuba"
    ],
    "imagePhotographer": "Viktor Strenada",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/769935799",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) Viktor Strenada, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Chilabothrus&species=angulifer"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Chilabothrus_angulifer"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Chilabothrus%20angulifer&searchType=species"
      }
    ]
  },
  {
    "id": "jamaican-boa",
    "slug": "jamaican-boa",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Jamaican Boa",
    "scientific": "Chilabothrus subflavus",
    "rating": 0,
    "venom": [],
    "note": "Yellow boa of Jamaica; harmless constrictor.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Jamaica",
    "habitat": "Forest and caves",
    "diet": "Rodents, birds and bats",
    "behavior": "Arboreal and terrestrial.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Yellow boa of Jamaica; harmless constrictor.",
    "length": "1.8–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Vulnerable",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d2/Epicrates_subflavus.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Jamaica"
    ],
    "imagePhotographer": "TimVickers",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Epicrates_subflavus.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Epicrates_subflavus.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "TimVickers (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Chilabothrus&species=subflavus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Chilabothrus_subflavus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Chilabothrus%20subflavus&searchType=species"
      }
    ]
  },
  {
    "id": "puerto-rican-boa",
    "slug": "puerto-rican-boa",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Puerto Rican Boa",
    "scientific": "Chilabothrus inornatus",
    "rating": 0,
    "venom": [],
    "note": "Boa of Puerto Rico; harmless constrictor.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Puerto Rico",
    "habitat": "Forest and caves",
    "diet": "Rodents, birds and bats",
    "behavior": "Nocturnal; shelters in caves.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Boa of Puerto Rico; harmless constrictor.",
    "length": "1.5–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/e6/Puerto_rican_boa.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Puerto Rico"
    ],
    "imagePhotographer": "Mike Morel, U.S. Fish and Wildlife Service",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Puerto_rican_boa.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Puerto_rican_boa.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Mike Morel, U.S. Fish and Wildlife Service (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Chilabothrus&species=inornatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Chilabothrus_inornatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Chilabothrus%20inornatus&searchType=species"
      }
    ]
  },
  {
    "id": "dominican-boa",
    "slug": "dominican-boa",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Dominican Boa",
    "scientific": "Chilabothrus striatus",
    "rating": 0,
    "venom": [],
    "note": "Boa of Hispaniola; harmless constrictor.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Hispaniola",
    "habitat": "Forest and farmland",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial and climbing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Boa of Hispaniola; harmless constrictor.",
    "length": "1.5–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/8a/%D0%A1%D1%82%D1%80%D0%BE%D0%B9%D0%BD%D1%8B%D0%B9_%D1%83%D0%B4%D0%B0%D0%B2_%D0%93%D1%80%D0%BE%D0%B4%D0%BD%D0%BE.JPG",
    "imageCredit": "Wikimedia",
    "countries": [
      "Dominican Republic"
    ],
    "imagePhotographer": "Шатилло Г.В.",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:%D0%A1%D1%82%D1%80%D0%BE%D0%B9%D0%BD%D1%8B%D0%B9_%D1%83%D0%B4%D0%B0%D0%B2_%D0%93%D1%80%D0%BE%D0%B4%D0%BD%D0%BE.JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Шатилло Г.В. (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Chilabothrus&species=striatus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Chilabothrus_striatus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Chilabothrus%20striatus&searchType=species"
      }
    ]
  },
  {
    "id": "common-boa",
    "slug": "common-boa",
    "continents": [
      "North America",
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Common Boa",
    "scientific": "Boa imperator",
    "rating": 0,
    "venom": [],
    "note": "Central American boa, often kept as a pet; harmless constrictor.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Central America and northern South America",
    "habitat": "Forest, scrub and farmland",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial and climbing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Central American boa, often kept as a pet; harmless constrictor.",
    "length": "1.5–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b1/Boa_constrictor_imperator.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Belize",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Costa Rica",
      "Ecuador",
      "French Guiana",
      "Guatemala",
      "Guyana",
      "Honduras",
      "Mexico",
      "Nicaragua",
      "Panama",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Esteban Alzate",
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Boa_constrictor_imperator.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Esteban Alzate (CC BY-SA 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Boa&species=imperator"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Boa_imperator"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Boa%20imperator&searchType=species"
      }
    ]
  },
  {
    "id": "amazon-tree-boa",
    "slug": "amazon-tree-boa",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Amazon Tree Boa",
    "scientific": "Corallus hortulana",
    "rating": 0,
    "venom": [],
    "note": "Colourful tree boa of the Amazon; harmless but defensive.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Amazon Basin",
    "habitat": "Rainforest canopy",
    "diet": "Birds, bats and rodents",
    "behavior": "Arboreal; rests in trees.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Colourful tree boa of the Amazon; harmless but defensive.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/5e/Corallus_hortulanus_in_Ecuador.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "Peru",
      "Venezuela"
    ],
    "imagePhotographer": "ggallice (Geoff Gallice)",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Corallus_hortulanus_in_Ecuador.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "ggallice (Geoff Gallice) (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Corallus&species=hortulana"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Corallus_hortulana"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Corallus%20hortulana&searchType=species"
      }
    ]
  },
  {
    "id": "central-american-tree-boa",
    "slug": "central-american-tree-boa",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Central American Tree Boa",
    "scientific": "Corallus ruschenbergerii",
    "rating": 0,
    "venom": [],
    "note": "Tree boa of Central and northern South America.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Central and South America",
    "habitat": "Rainforest",
    "diet": "Birds and bats",
    "behavior": "Arboreal; rests in trees.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Tree boa of Central and northern South America.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/fb/Corallus_ruschenbergerii.JPG",
    "imageCredit": "Wikimedia",
    "countries": [
      "Argentina",
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "French Guiana",
      "Guyana",
      "Paraguay",
      "Peru",
      "Suriname",
      "Uruguay",
      "Venezuela"
    ],
    "imagePhotographer": "Prprjp",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Corallus_ruschenbergerii.JPG",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Corallus_ruschenbergerii.JPG",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Prprjp (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Corallus&species=ruschenbergerii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Corallus_ruschenbergerii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Corallus%20ruschenbergerii&searchType=species"
      }
    ]
  },
  {
    "id": "dumerils-boa",
    "slug": "dumerils-boa",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Dumeril's Boa",
    "scientific": "Acrantophis dumerili",
    "rating": 0,
    "venom": [],
    "note": "Ground boa of Madagascar; harmless constrictor.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Madagascar",
    "habitat": "Dry forest and savanna",
    "diet": "Rodents, birds and bats",
    "behavior": "Terrestrial; shelters in burrows.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Ground boa of Madagascar; harmless constrictor.",
    "length": "1.5–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/4f/Dumeril%27s_Madagascar_ground_boa_%28Acrantophis_dumerili%29_male_Reniala.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Madagascar"
    ],
    "imagePhotographer": "Charles J. Sharp",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Dumeril%27s_Madagascar_ground_boa_(Acrantophis_dumerili)_male_Reniala.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Charles J. Sharp (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Acrantophis&species=dumerili"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Acrantophis_dumerili"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Acrantophis%20dumerili&searchType=species"
      }
    ]
  },
  {
    "id": "madagascar-ground-boa",
    "slug": "madagascar-ground-boa",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Madagascar Ground Boa",
    "scientific": "Acrantophis madagascariensis",
    "rating": 0,
    "venom": [],
    "note": "Largest snake in Madagascar; harmless constrictor.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Madagascar",
    "habitat": "Forest and savanna",
    "diet": "Rodents, birds and bats",
    "behavior": "Terrestrial; ambush hunter.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Largest snake in Madagascar; harmless constrictor.",
    "length": "2.0–3.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/0/0e/Madagascar_ground_boa_%28Acrantophis_madagascariensis%29_Lokobe.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Madagascar"
    ],
    "imagePhotographer": "Charles J. Sharp",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Madagascar_ground_boa_(Acrantophis_madagascariensis)_Lokobe.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Charles J. Sharp (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Acrantophis&species=madagascariensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Acrantophis_madagascariensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Acrantophis%20madagascariensis&searchType=species"
      }
    ]
  },
  {
    "id": "madagascar-tree-boa",
    "slug": "madagascar-tree-boa",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Madagascar Tree Boa",
    "scientific": "Sanzinia madagascariensis",
    "rating": 0,
    "venom": [],
    "note": "Arboreal boa of Madagascar; harmless.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Madagascar",
    "habitat": "Rainforest",
    "diet": "Birds, bats and rodents",
    "behavior": "Arboreal; rests in trees.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Arboreal boa of Madagascar; harmless.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/de/Madagascar_Ground_Boa_%28Sanzinia_madagascariensis%29_%287629832256%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Madagascar"
    ],
    "imagePhotographer": "Bernard DUPONT from FRANCE",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Madagascar_Ground_Boa_(Sanzinia_madagascariensis)_(7629832256).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Bernard DUPONT from FRANCE (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Sanzinia&species=madagascariensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Sanzinia_madagascariensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Sanzinia%20madagascariensis&searchType=species"
      }
    ]
  },
  {
    "id": "kenyan-sand-boa",
    "slug": "kenyan-sand-boa",
    "continents": [
      "Africa"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Kenyan Sand Boa",
    "scientific": "Eryx colubrinus",
    "rating": 0,
    "venom": [],
    "note": "Sand boa of East Africa; harmless burrower.",
    "family": "Erycidae",
    "category": "Sand boa",
    "region": "East Africa",
    "habitat": "Dry savanna and sandy soil",
    "diet": "Rodents",
    "behavior": "Burrowing; ambushes prey.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Sand boa of East Africa; harmless burrower.",
    "length": "0.4–0.7 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/fd/Eryx_colubrinus_close_up.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Ethiopia",
      "Kenya",
      "Tanzania",
      "Uganda"
    ],
    "imagePhotographer": "The Reptilarium",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Eryx_colubrinus_close_up.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "The Reptilarium (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Eryx&species=colubrinus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Eryx_colubrinus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Eryx%20colubrinus&searchType=species"
      }
    ],
    "altNames": [
      "Egyptian Sand Boa"
    ]
  },
  {
    "id": "anaconda-bolivian",
    "slug": "anaconda-bolivian",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Anaconda (Bolivian)",
    "scientific": "Eunectes beniensis",
    "rating": 0,
    "venom": [],
    "note": "Bolivian anaconda; large aquatic constrictor.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Bolivia",
    "habitat": "Rivers, swamps and wetlands",
    "diet": "Fish, birds and mammals",
    "behavior": "Aquatic; ambush hunter.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Bolivian anaconda; large aquatic constrictor.",
    "length": "3.0–4.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b6/Eunectes_beniensis%2C_Rio_Beni%2C_Puerto_Salinas%2C_El_Beni%2C_Bolivia.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bolivia"
    ],
    "imagePhotographer": "Phil Whitehouse",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Eunectes_beniensis,_Rio_Beni,_Puerto_Salinas,_El_Beni,_Bolivia.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Phil Whitehouse (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Eunectes&species=beniensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Eunectes_beniensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Eunectes%20beniensis&searchType=species"
      }
    ]
  },
  {
    "id": "dark-spotted-anaconda",
    "slug": "dark-spotted-anaconda",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Dark-spotted Anaconda",
    "scientific": "Eunectes deschauenseei",
    "rating": 0,
    "venom": [],
    "note": "Rare dark-spotted anaconda of the Amazon.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Amazon Basin",
    "habitat": "Swamps and flooded forest",
    "diet": "Fish and mammals",
    "behavior": "Aquatic.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Rare dark-spotted anaconda of the Amazon.",
    "length": "2.0–3.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/17/Eunectes_deschauenseei.png",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "Peru",
      "Venezuela"
    ],
    "imagePhotographer": "Paola de La Quintana",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Eunectes_deschauenseei.png",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Paola de La Quintana (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Eunectes&species=deschauenseei"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Eunectes_deschauenseei"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Eunectes%20deschauenseei&searchType=species"
      }
    ]
  },
  {
    "id": "fox-snake",
    "slug": "fox-snake",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Fox Snake",
    "scientific": "Pantherophis vulpinus",
    "rating": 0,
    "venom": [],
    "note": "Fox snake of the Great Lakes region; harmless constrictor.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "North America",
    "habitat": "Prairie, wetlands and farmland",
    "diet": "Rodents",
    "behavior": "Terrestrial; basks by day.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Fox snake of the Great Lakes region; harmless constrictor.",
    "length": "0.9–1.4 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c5/Eastern_Fox_Snake_%28Pantherophis_gloydi%29_%2817627025718%29.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Canada",
      "Mexico",
      "United States"
    ],
    "imagePhotographer": "Andrew C",
    "imageLicense": "CC BY 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Eastern_Fox_Snake_(Pantherophis_gloydi)_(17627025718).jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Andrew C (CC BY 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Pantherophis&species=vulpinus"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Pantherophis_vulpinus"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Pantherophis%20vulpinus&searchType=species"
      }
    ],
    "altNames": [
      "Eastern Fox Snake"
    ]
  },
  {
    "id": "rough-scaled-python",
    "slug": "rough-scaled-python",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Rough-scaled Python",
    "scientific": "Morelia carinata",
    "rating": 0,
    "venom": [],
    "note": "Rough-scaled python of northern Australia; harmless constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Northern Australia",
    "habitat": "Rocky woodland and gorges",
    "diet": "Birds, bats and rodents",
    "behavior": "Terrestrial and climbing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Rough-scaled python of northern Australia; harmless constrictor.",
    "length": "1.8–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/71/Morelia-Carinata.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Reptilefact",
    "imageLicense": "CC BY-SA 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Morelia-Carinata.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Reptilefact (CC BY-SA 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Morelia&species=carinata"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Morelia_carinata"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Morelia%20carinata&searchType=species"
      }
    ]
  },
  {
    "id": "scrub-python",
    "slug": "scrub-python",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "requires expert review",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Scrub Python",
    "scientific": "Morelia kinghorni",
    "rating": 0,
    "venom": [],
    "note": "Large scrub python of Queensland; harmless constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Queensland, Australia",
    "habitat": "Rainforest and woodland",
    "diet": "Wallabies, birds and bats",
    "behavior": "Terrestrial and climbing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Large scrub python of Queensland; harmless constrictor.",
    "length": "3.0–4.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/ab/Australian_Scrub_Python_%28Morelia_kinghorni%29_Australia_Zoo.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "gdayonu (Michael)",
    "imageLicense": "CC BY-SA 2.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Australian_Scrub_Python_(Morelia_kinghorni)_Australia_Zoo.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "gdayonu (Michael) (CC BY-SA 2.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Morelia&species=kinghorni"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Morelia_kinghorni"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Morelia%20kinghorni&searchType=species"
      }
    ]
  },
  {
    "id": "tanimbar-python",
    "slug": "tanimbar-python",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Tanimbar Python",
    "scientific": "Simalia nauta",
    "rating": 0,
    "venom": [],
    "note": "Python of the Tanimbar Islands; harmless constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Tanimbar Islands, Indonesia",
    "habitat": "Forest and scrub",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Python of the Tanimbar Islands; harmless constrictor.",
    "length": "1.5–2.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/99/Morelia_nauta_xanthic.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Indonesia"
    ],
    "imagePhotographer": "Tigerpython",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Morelia_nauta_xanthic.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Tigerpython (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Simalia&species=nauta"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Simalia_nauta"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Simalia%20nauta&searchType=species"
      }
    ]
  },
  {
    "id": "pygmy-python",
    "slug": "pygmy-python",
    "continents": [
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Pygmy Python",
    "scientific": "Antaresia perthensis",
    "rating": 0,
    "venom": [],
    "note": "Smallest python in the world; harmless.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Western Australia",
    "habitat": "Rocky hills and spinifex",
    "diet": "Lizards and rodents",
    "behavior": "Nocturnal; shelters in rocks.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Smallest python in the world; harmless.",
    "length": "0.5–0.7 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/9c/Antaresia_perthensis.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia"
    ],
    "imagePhotographer": "Smacdonald",
    "imageLicense": "CC BY-SA 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Antaresia_perthensis.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Smacdonald (CC BY-SA 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Antaresia&species=perthensis"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Antaresia_perthensis"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Antaresia%20perthensis&searchType=species"
      }
    ]
  },
  {
    "id": "dwarf-sand-boa",
    "slug": "dwarf-sand-boa",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Dwarf Sand Boa",
    "scientific": "Eryx miliaris",
    "rating": 0,
    "venom": [],
    "note": "Small sand boa of Central Asia; harmless burrower.",
    "family": "Erycidae",
    "category": "Sand boa",
    "region": "Central Asia",
    "habitat": "Desert and sandy steppe",
    "diet": "Rodents and lizards",
    "behavior": "Burrowing.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Small sand boa of Central Asia; harmless burrower.",
    "length": "0.3–0.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2d/BennyTrapp_Eryx_miliaris.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Afghanistan",
      "Kazakhstan",
      "Kyrgyzstan",
      "Tajikistan",
      "Turkmenistan",
      "Uzbekistan"
    ],
    "imagePhotographer": "Benny Trapp",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:BennyTrapp_Eryx_miliaris.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Benny Trapp (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Eryx&species=miliaris"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Eryx_miliaris"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Eryx%20miliaris&searchType=species"
      }
    ]
  },
  {
    "id": "silver-boa",
    "slug": "silver-boa",
    "continents": [
      "North America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Silver Boa",
    "scientific": "Chilabothrus argentum",
    "rating": 0,
    "venom": [],
    "note": "Rare silver boa of the Bahamas; harmless constrictor.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Bahamas",
    "habitat": "Forest and rocky areas",
    "diet": "Rodents and birds",
    "behavior": "Arboreal and terrestrial.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Rare silver boa of the Bahamas; harmless constrictor.",
    "length": "1.5–2.0 m",
    "activity": "Nocturnal",
    "conservation": "Critically Endangered",
    "countries": [
      "Bahamas"
    ],
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Chilabothrus&species=argentum"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Chilabothrus_argentum"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Chilabothrus%20argentum&searchType=species"
      }
    ]
  },
  {
    "id": "amazon-basin-emerald-tree-boa",
    "slug": "amazon-basin-emerald-tree-boa",
    "continents": [
      "South America"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Amazon Basin Emerald Tree Boa",
    "scientific": "Corallus batesii",
    "rating": 0,
    "venom": [],
    "note": "Emerald tree boa of the Amazon Basin; harmless but defensive.",
    "family": "Boidae",
    "category": "Boa",
    "region": "Amazon Basin",
    "habitat": "Rainforest canopy",
    "diet": "Birds, bats and rodents",
    "behavior": "Arboreal; rests in trees.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Emerald tree boa of the Amazon Basin; harmless but defensive.",
    "length": "1.2–1.8 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/de/Emerald_Tree_Boa_-_Corallus_batesii.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Bolivia",
      "Brazil",
      "Colombia",
      "Ecuador",
      "Peru",
      "Venezuela"
    ],
    "imagePhotographer": "Tylervigen",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Emerald_Tree_Boa_-_Corallus_batesii.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Tylervigen (CC BY 4.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Corallus&species=batesii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Corallus_batesii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Corallus%20batesii&searchType=species"
      }
    ]
  },
  {
    "id": "philippine-cat-snake",
    "slug": "philippine-cat-snake",
    "continents": [
      "Asia"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Philippine Cat Snake",
    "scientific": "Boiga philippina",
    "rating": 1,
    "venom": ["Mild venom"],
    "note": "Cat snake of the Philippines with mild venom.",
    "family": "Colubridae",
    "category": "Colubrid",
    "region": "Philippines",
    "habitat": "Forest",
    "diet": "Birds and lizards",
    "behavior": "Arboreal and nocturnal.",
    "status": "Mildly venomous",
    "ratingLabel": "Low reported human effect",
    "profile": "Cat snake of the Philippines with mild venom.",
    "length": "1.0–1.5 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/8d/Boiga_philippina.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Philippines"
    ],
    "imagePhotographer": "Gamblerboy",
    "imageLicense": "CC BY-SA 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Boiga_philippina.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "share-alike",
    "imageAttribution": "Gamblerboy (CC BY-SA 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Boiga&species=philippina"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Boiga_philippina"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Boiga%20philippina&searchType=species"
      }
    ]
  },
  {
    "id": "macklots-python",
    "slug": "macklots-python",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Macklot's Python",
    "scientific": "Liasis mackloti",
    "rating": 0,
    "venom": [],
    "note": "Python of Indonesia and New Guinea; harmless constrictor.",
    "family": "Pythonidae",
    "category": "Python",
    "region": "Indonesia and New Guinea",
    "habitat": "Forest, wetlands and farmland",
    "diet": "Rodents and birds",
    "behavior": "Terrestrial; often near water.",
    "status": "Non-venomous",
    "ratingLabel": "Non-venomous",
    "profile": "Python of Indonesia and New Guinea; harmless constrictor.",
    "length": "2.0–3.0 m",
    "activity": "Nocturnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/53/Liasis_mackloti_savuensis_2.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Indonesia",
      "Papua New Guinea"
    ],
    "imagePhotographer": "TimVickers",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Liasis_mackloti_savuensis_2.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Liasis_mackloti_savuensis_2.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "TimVickers (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Liasis&species=mackloti"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Liasis_mackloti"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Liasis%20mackloti&searchType=species"
      }
    ],
    "altNames": [
      "Freckled Python"
    ]
  },
  {
    "id": "dubois-sea-snake",
    "slug": "dubois-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Dubois' Sea Snake",
    "scientific": "Aipysurus duboisii",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Myotoxic"
    ],
    "note": "One of the most venomous sea snakes; its venom can affect nerves and muscle tissue.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indo-Pacific and northern Australia",
    "habitat": "Coral reefs and shallow tropical seas",
    "diet": "Fish and fish eggs",
    "behavior": "Swims among reefs; rarely comes ashore.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "One of the most venomous sea snakes; its venom can affect nerves and muscle tissue.",
    "length": "0.8–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://inaturalist-open-data.s3.amazonaws.com/photos/603094471/large.jpg",
    "imageCredit": "iNaturalist",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea",
      "Philippines"
    ],
    "imagePhotographer": "rcrofts",
    "imageLicense": "CC BY 4.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "imageSource": "https://www.inaturalist.org/photos/603094471",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "(c) rcrofts, some rights reserved (CC BY)",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Aipysurus&species=duboisii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Aipysurus_duboisii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Aipysurus%20duboisii&searchType=species"
      }
    ],
    "altNames": [
      "Reef Shallows Sea Snake"
    ]
  },
  {
    "id": "belchers-sea-snake",
    "slug": "belchers-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "verifiedAt": "2026-12-01",
    "name": "Belcher's Sea Snake",
    "scientific": "Hydrophis belcheri",
    "rating": 5,
    "venom": [
      "Neurotoxic",
      "Myotoxic"
    ],
    "note": "Famously venomous sea snake of tropical reefs; venom can affect nerves and muscle tissue.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indo-Pacific",
    "habitat": "Coral reefs and shallow tropical seas",
    "diet": "Small fish and fish eggs",
    "behavior": "Docile sea snake; spends its life at sea.",
    "status": "Venomous",
    "ratingLabel": "Very high potential severity",
    "profile": "Famously venomous sea snake of tropical reefs; venom can affect nerves and muscle tissue.",
    "length": "0.5–1.0 m",
    "activity": "Diurnal",
    "conservation": "Data Deficient",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/ba/Hydrophis_belcheri_-_journal.pone.0027373.g005.png",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "Indonesia",
      "Philippines",
      "Thailand",
      "Vietnam"
    ],
    "imagePhotographer": "Rasmussen AR, Murphy JC, Ompi M, Gibbons JW, Uetz P (2011)",
    "imageLicense": "CC BY 2.5",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/2.5/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Hydrophis_belcheri_-_journal.pone.0027373.g005.png",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Rasmussen AR, Murphy JC, Ompi M, Gibbons JW, Uetz P (2011) (CC BY 2.5) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=belcheri"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_belcheri"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20belcheri&searchType=species"
      }
    ],
    "altNames": [
      "Faint-banded Sea Snake"
    ]
  },
  {
    "id": "hardwicks-sea-snake",
    "slug": "hardwicks-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedBy": "Reptile Database; Wikipedia",
    "verifiedAt": "2026-12-01",
    "name": "Hardwick's Sea Snake",
    "scientific": "Hydrophis hardwickii",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Myotoxic"
    ],
    "note": "Venomous sea snake of warm coastal waters; venom can affect nerves and muscle tissue.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indo-Pacific",
    "habitat": "Shallow coastal seas and estuaries",
    "diet": "Small fish",
    "behavior": "Swims in coastal waters; rarely comes ashore.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Venomous sea snake of warm coastal waters; venom can affect nerves and muscle tissue.",
    "length": "0.8–1.2 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/9a/Lapemis_hardwickii.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "India",
      "Indonesia",
      "Malaysia",
      "Philippines",
      "Thailand"
    ],
    "imagePhotographer": "R. Soedirman",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Lapemis_hardwickii.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Lapemis_hardwickii.jpg",
    "mediaType": "illustration",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "R. Soedirman (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=hardwickii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_hardwickii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20hardwickii&searchType=species"
      }
    ]
  },
  {
    "id": "horned-sea-snake",
    "slug": "horned-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Horned Sea Snake",
    "scientific": "Hydrophis peronii",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Myotoxic"
    ],
    "note": "Horned sea snake with a spiny head; venom can affect nerves and muscle tissue.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Indo-Pacific and northern Australia",
    "habitat": "Coral reefs and shallow tropical seas",
    "diet": "Small fish and fish eggs",
    "behavior": "Swims among reefs; rarely comes ashore.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Horned sea snake with a spiny head; venom can affect nerves and muscle tissue.",
    "length": "0.8–1.3 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/70/Acalyptus_superciliosus.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "Indonesia",
      "Papua New Guinea",
      "Philippines",
      "Thailand"
    ],
    "imagePhotographer": "Giorgio Jan",
    "imageLicense": "Public domain",
    "imageLicenseUrl": "https://commons.wikimedia.org/wiki/File:Acalyptus_superciliosus.jpg",
    "imageSource": "https://commons.wikimedia.org/wiki/File:Acalyptus_superciliosus.jpg",
    "mediaType": "illustration",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Giorgio Jan (Public domain) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=peronii"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_peronii"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20peronii&searchType=species"
      }
    ],
    "altNames": [
      "Spiny-headed Sea Snake"
    ]
  },
  {
    "id": "olive-headed-sea-snake",
    "slug": "olive-headed-sea-snake",
    "continents": [
      "Asia",
      "Oceania"
    ],
    "lastReviewed": "2026-12-01",
    "verification": "partially verified",
    "verifiedAt": "2026-12-01",
    "verifiedBy": "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)",
    "name": "Olive-headed Sea Snake",
    "scientific": "Hydrophis major",
    "rating": 4,
    "venom": [
      "Neurotoxic",
      "Myotoxic"
    ],
    "note": "Large olive-headed sea snake of the western Pacific; venom can affect nerves and muscle tissue.",
    "family": "Elapidae",
    "category": "Sea snake",
    "region": "Western Pacific",
    "habitat": "Coral reefs and shallow tropical seas",
    "diet": "Small fish",
    "behavior": "Swims among reefs; rarely comes ashore.",
    "status": "Venomous",
    "ratingLabel": "High potential severity",
    "profile": "Large olive-headed sea snake of the western Pacific; venom can affect nerves and muscle tissue.",
    "length": "1.0–1.6 m",
    "activity": "Diurnal",
    "conservation": "Least Concern",
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/8d/A_greater_sea_snake_Hydrophis_major_in_the_Baie_des_citrons%2C_New_Caledonia_-_Ecs22877-fig-0001-m.jpg",
    "imageCredit": "Wikimedia",
    "countries": [
      "Australia",
      "Indonesia",
      "New Caledonia",
      "Papua New Guinea",
      "Philippines"
    ],
    "imagePhotographer": "Claire Goiran",
    "imageLicense": "CC BY 3.0",
    "imageLicenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "imageSource": "https://commons.wikimedia.org/wiki/File:A_greater_sea_snake_Hydrophis_major_in_the_Baie_des_citrons,_New_Caledonia_-_Ecs22877-fig-0001-m.jpg",
    "mediaType": "photo",
    "imageReuse": "free",
    "imageModification": "allowed",
    "imageAttribution": "Claire Goiran (CC BY 3.0) — via Wikimedia Commons",
    "references": [
      {
        "title": "The Reptile Database",
        "url": "https://reptile-database.reptarium.cz/species?genus=Hydrophis&species=major"
      },
      {
        "title": "Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Hydrophis_major"
      },
      {
        "title": "IUCN Red List (search)",
        "url": "https://www.iucnredlist.org/search?query=Hydrophis%20major&searchType=species"
      }
    ],
    "altNames": [
      "Greater Sea Snake"
    ]
  }
];

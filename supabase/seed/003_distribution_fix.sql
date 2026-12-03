-- Seed delta: 2026-12-03 distribution correction (Reptile Database audit).
-- Applies the country-list correction to an EXISTING database that already
-- ran the old seed (supabase/seed/002_species.sql as of 2026-12-02, 1792 links).
-- Run AFTER the old seed load finishes. Standalone + idempotent: deletes are
-- no-ops for absent rows; inserts use ON CONFLICT DO NOTHING. Result:
-- species_countries 1792 -> 1660 links (661 removed, 529 added, 233 species).
-- 13 parser-error additions were excluded and 12 wrongly-removed countries
-- restored against the RD text — see scripts/apply_distribution_corrections.js
-- and ~/workspace/snake-mania/distribution-apply-audit.json. Do NOT run on a
-- fresh install: the regenerated 002_species.sql already carries the new lists.
-- 661 deletes, then 529 inserts. Generated 2026-12-03.

-- 1. Remove the 661 country links the correction drops.
delete from species_countries where species_id = 'eastern-brown-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'black-mamba' and country_code = 'gh'; -- Ghana
delete from species_countries where species_id = 'black-mamba' and country_code = 'ng'; -- Nigeria
delete from species_countries where species_id = 'king-cobra' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'king-cobra' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'king-cobra' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'king-cobra' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'many-banded-krait' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'many-banded-krait' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'saw-scaled-viper' and country_code = 'bd'; -- Bangladesh
delete from species_countries where species_id = 'saw-scaled-viper' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'saw-scaled-viper' and country_code = 'np'; -- Nepal
delete from species_countries where species_id = 'beaked-sea-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'beaked-sea-snake' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'beaked-sea-snake' and country_code = 'mg'; -- Madagascar
delete from species_countries where species_id = 'beaked-sea-snake' and country_code = 'pg'; -- Papua New Guinea
delete from species_countries where species_id = 'beaked-sea-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'beaked-sea-snake' and country_code = 'za'; -- South Africa
delete from species_countries where species_id = 'yellow-bellied-sea-snake' and country_code = 'pg'; -- Papua New Guinea
delete from species_countries where species_id = 'cape-cobra' and country_code = 'ao'; -- Angola
delete from species_countries where species_id = 'forest-cobra' and country_code = 'gh'; -- Ghana
delete from species_countries where species_id = 'forest-cobra' and country_code = 'ke'; -- Kenya
delete from species_countries where species_id = 'forest-cobra' and country_code = 'za'; -- South Africa
delete from species_countries where species_id = 'forest-cobra' and country_code = 'tz'; -- Tanzania
delete from species_countries where species_id = 'eastern-green-mamba' and country_code = 'cm'; -- Cameroon
delete from species_countries where species_id = 'eastern-green-mamba' and country_code = 'gh'; -- Ghana
delete from species_countries where species_id = 'eastern-green-mamba' and country_code = 'ng'; -- Nigeria
delete from species_countries where species_id = 'gaboon-viper' and country_code = 'gh'; -- Ghana
delete from species_countries where species_id = 'puff-adder' and country_code = 'ae'; -- United Arab Emirates
delete from species_countries where species_id = 'puff-adder' and country_code = 'ye'; -- Yemen
delete from species_countries where species_id = 'fer-de-lance' and country_code = 'ar'; -- Argentina
delete from species_countries where species_id = 'fer-de-lance' and country_code = 'bo'; -- Bolivia
delete from species_countries where species_id = 'fer-de-lance' and country_code = 'br'; -- Brazil
delete from species_countries where species_id = 'fer-de-lance' and country_code = 'gf'; -- French Guiana
delete from species_countries where species_id = 'fer-de-lance' and country_code = 'gy'; -- Guyana
delete from species_countries where species_id = 'fer-de-lance' and country_code = 'py'; -- Paraguay
delete from species_countries where species_id = 'fer-de-lance' and country_code = 'pe'; -- Peru
delete from species_countries where species_id = 'fer-de-lance' and country_code = 'sr'; -- Suriname
delete from species_countries where species_id = 'fer-de-lance' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'south-american-bushmaster' and country_code = 'ar'; -- Argentina
delete from species_countries where species_id = 'south-american-bushmaster' and country_code = 'bz'; -- Belize
delete from species_countries where species_id = 'south-american-bushmaster' and country_code = 'cr'; -- Costa Rica
delete from species_countries where species_id = 'south-american-bushmaster' and country_code = 'gt'; -- Guatemala
delete from species_countries where species_id = 'south-american-bushmaster' and country_code = 'hn'; -- Honduras
delete from species_countries where species_id = 'south-american-bushmaster' and country_code = 'mx'; -- Mexico
delete from species_countries where species_id = 'south-american-bushmaster' and country_code = 'ni'; -- Nicaragua
delete from species_countries where species_id = 'south-american-bushmaster' and country_code = 'pa'; -- Panama
delete from species_countries where species_id = 'south-american-bushmaster' and country_code = 'py'; -- Paraguay
delete from species_countries where species_id = 'south-american-bushmaster' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'egyptian-cobra' and country_code = 'il'; -- Israel
delete from species_countries where species_id = 'egyptian-cobra' and country_code = 'jo'; -- Jordan
delete from species_countries where species_id = 'egyptian-cobra' and country_code = 'om'; -- Oman
delete from species_countries where species_id = 'egyptian-cobra' and country_code = 'sa'; -- Saudi Arabia
delete from species_countries where species_id = 'egyptian-cobra' and country_code = 'tn'; -- Tunisia
delete from species_countries where species_id = 'egyptian-cobra' and country_code = 'ae'; -- United Arab Emirates
delete from species_countries where species_id = 'egyptian-cobra' and country_code = 'ye'; -- Yemen
delete from species_countries where species_id = 'black-necked-spitting-cobra' and country_code = 'bw'; -- Botswana
delete from species_countries where species_id = 'black-necked-spitting-cobra' and country_code = 'mz'; -- Mozambique
delete from species_countries where species_id = 'black-necked-spitting-cobra' and country_code = 'na'; -- Namibia
delete from species_countries where species_id = 'black-necked-spitting-cobra' and country_code = 'za'; -- South Africa
delete from species_countries where species_id = 'black-necked-spitting-cobra' and country_code = 'zw'; -- Zimbabwe
delete from species_countries where species_id = 'malayan-pit-viper' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'malayan-pit-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'malayan-pit-viper' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'white-lipped-pit-viper' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'white-lipped-pit-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'white-lipped-pit-viper' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'common-european-adder' and country_code = 'gr'; -- Greece
delete from species_countries where species_id = 'common-european-adder' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'common-european-adder' and country_code = 'es'; -- Spain
delete from species_countries where species_id = 'horned-viper' and country_code = 'om'; -- Oman
delete from species_countries where species_id = 'horned-viper' and country_code = 'sa'; -- Saudi Arabia
delete from species_countries where species_id = 'horned-viper' and country_code = 'ae'; -- United Arab Emirates
delete from species_countries where species_id = 'horned-viper' and country_code = 'ye'; -- Yemen
delete from species_countries where species_id = 'mangrove-snake' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'mangrove-snake' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'paradise-flying-snake' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'paradise-flying-snake' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'paradise-flying-snake' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'brown-tree-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'brown-tree-snake' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'brown-tree-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'western-hognose-snake' and country_code = 'mx'; -- Mexico
delete from species_countries where species_id = 'false-water-cobra' and country_code = 'co'; -- Colombia
delete from species_countries where species_id = 'false-water-cobra' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'false-water-cobra' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'ball-python' and country_code = 'ao'; -- Angola
delete from species_countries where species_id = 'burmese-python' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'burmese-python' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'burmese-python' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'indian-python' and country_code = 'lk'; -- Sri Lanka
delete from species_countries where species_id = 'african-rock-python' and country_code = 'bw'; -- Botswana
delete from species_countries where species_id = 'african-rock-python' and country_code = 'mz'; -- Mozambique
delete from species_countries where species_id = 'african-rock-python' and country_code = 'na'; -- Namibia
delete from species_countries where species_id = 'african-rock-python' and country_code = 'za'; -- South Africa
delete from species_countries where species_id = 'african-rock-python' and country_code = 'zm'; -- Zambia
delete from species_countries where species_id = 'african-rock-python' and country_code = 'zw'; -- Zimbabwe
delete from species_countries where species_id = 'green-anaconda' and country_code = 'ar'; -- Argentina
delete from species_countries where species_id = 'green-anaconda' and country_code = 'sr'; -- Suriname
delete from species_countries where species_id = 'green-anaconda' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'yellow-anaconda' and country_code = 'co'; -- Colombia
delete from species_countries where species_id = 'yellow-anaconda' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'yellow-anaconda' and country_code = 'gf'; -- French Guiana
delete from species_countries where species_id = 'yellow-anaconda' and country_code = 'gy'; -- Guyana
delete from species_countries where species_id = 'yellow-anaconda' and country_code = 'pe'; -- Peru
delete from species_countries where species_id = 'yellow-anaconda' and country_code = 'sr'; -- Suriname
delete from species_countries where species_id = 'yellow-anaconda' and country_code = 've'; -- Venezuela
delete from species_countries where species_id = 'boa-constrictor' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'boa-constrictor' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'emerald-tree-boa' and country_code = 'ar'; -- Argentina
delete from species_countries where species_id = 'emerald-tree-boa' and country_code = 'bo'; -- Bolivia
delete from species_countries where species_id = 'emerald-tree-boa' and country_code = 'co'; -- Colombia
delete from species_countries where species_id = 'emerald-tree-boa' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'emerald-tree-boa' and country_code = 'py'; -- Paraguay
delete from species_countries where species_id = 'emerald-tree-boa' and country_code = 'pe'; -- Peru
delete from species_countries where species_id = 'emerald-tree-boa' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'rainbow-boa' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'rainbow-boa' and country_code = 'py'; -- Paraguay
delete from species_countries where species_id = 'rainbow-boa' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'oriental-rat-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'oriental-rat-snake' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'milk-snake' and country_code = 'bz'; -- Belize
delete from species_countries where species_id = 'milk-snake' and country_code = 'cr'; -- Costa Rica
delete from species_countries where species_id = 'milk-snake' and country_code = 'gt'; -- Guatemala
delete from species_countries where species_id = 'milk-snake' and country_code = 'hn'; -- Honduras
delete from species_countries where species_id = 'milk-snake' and country_code = 'ni'; -- Nicaragua
delete from species_countries where species_id = 'milk-snake' and country_code = 'pa'; -- Panama
delete from species_countries where species_id = 'common-wolf-snake' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'common-wolf-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'common-wolf-snake' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'common-wolf-snake' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'common-wolf-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'common-wolf-snake' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'common-wolf-snake' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'common-wolf-snake' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'checkered-keelback' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'checkered-keelback' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'checkered-keelback' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'checkered-keelback' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'common-sand-boa' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'red-sand-boa' and country_code = 'bd'; -- Bangladesh
delete from species_countries where species_id = 'red-sand-boa' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'red-sand-boa' and country_code = 'lk'; -- Sri Lanka
delete from species_countries where species_id = 'rubber-boa' and country_code = 'mx'; -- Mexico
delete from species_countries where species_id = 'equatorial-spitting-cobra' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'equatorial-spitting-cobra' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'equatorial-spitting-cobra' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'indochinese-spitting-cobra' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'indochinese-spitting-cobra' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'indochinese-spitting-cobra' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'indochinese-spitting-cobra' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'arabian-cobra' and country_code = 'ae'; -- United Arab Emirates
delete from species_countries where species_id = 'senegalese-cobra' and country_code = 'cm'; -- Cameroon
delete from species_countries where species_id = 'snouted-cobra' and country_code = 'ao'; -- Angola
delete from species_countries where species_id = 'snouted-cobra' and country_code = 'na'; -- Namibia
delete from species_countries where species_id = 'anchietas-cobra' and country_code = 'mz'; -- Mozambique
delete from species_countries where species_id = 'anchietas-cobra' and country_code = 'za'; -- South Africa
delete from species_countries where species_id = 'red-spitting-cobra' and country_code = 'ug'; -- Uganda
delete from species_countries where species_id = 'central-asian-cobra' and country_code = 'kz'; -- Kazakhstan
delete from species_countries where species_id = 'chinese-cobra' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'chinese-cobra' and country_code = 'kr'; -- South Korea
delete from species_countries where species_id = 'sunda-king-cobra' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'sunda-king-cobra' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'sunda-king-cobra' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'sunda-king-cobra' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'western-green-mamba' and country_code = 'cm'; -- Cameroon
delete from species_countries where species_id = 'malayan-krait' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'malayan-krait' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'malayan-krait' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'greater-black-krait' and country_code = 'pk'; -- Pakistan
delete from species_countries where species_id = 'greater-black-krait' and country_code = 'lk'; -- Sri Lanka
delete from species_countries where species_id = 'lesser-black-krait' and country_code = 'pk'; -- Pakistan
delete from species_countries where species_id = 'lesser-black-krait' and country_code = 'lk'; -- Sri Lanka
delete from species_countries where species_id = 'walls-krait' and country_code = 'pk'; -- Pakistan
delete from species_countries where species_id = 'walls-krait' and country_code = 'lk'; -- Sri Lanka
delete from species_countries where species_id = 'sind-krait' and country_code = 'bd'; -- Bangladesh
delete from species_countries where species_id = 'sind-krait' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'sind-krait' and country_code = 'np'; -- Nepal
delete from species_countries where species_id = 'sind-krait' and country_code = 'lk'; -- Sri Lanka
delete from species_countries where species_id = 'red-headed-krait' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'red-headed-krait' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'red-headed-krait' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'painted-coral-snake' and country_code = 'bo'; -- Bolivia
delete from species_countries where species_id = 'painted-coral-snake' and country_code = 'co'; -- Colombia
delete from species_countries where species_id = 'painted-coral-snake' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'painted-coral-snake' and country_code = 'gf'; -- French Guiana
delete from species_countries where species_id = 'painted-coral-snake' and country_code = 'gy'; -- Guyana
delete from species_countries where species_id = 'painted-coral-snake' and country_code = 'pe'; -- Peru
delete from species_countries where species_id = 'painted-coral-snake' and country_code = 'sr'; -- Suriname
delete from species_countries where species_id = 'painted-coral-snake' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'painted-coral-snake' and country_code = 've'; -- Venezuela
delete from species_countries where species_id = 'south-american-coral-snake' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'aquatic-coral-snake' and country_code = 've'; -- Venezuela
delete from species_countries where species_id = 'northern-death-adder' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'northern-death-adder' and country_code = 'pg'; -- Papua New Guinea
delete from species_countries where species_id = 'rough-scaled-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'rough-scaled-snake' and country_code = 'pg'; -- Papua New Guinea
delete from species_countries where species_id = 'coral-shield-cobra' and country_code = 'bw'; -- Botswana
delete from species_countries where species_id = 'coral-shield-cobra' and country_code = 'mz'; -- Mozambique
delete from species_countries where species_id = 'coral-shield-cobra' and country_code = 'zm'; -- Zambia
delete from species_countries where species_id = 'coral-shield-cobra' and country_code = 'zw'; -- Zimbabwe
delete from species_countries where species_id = 'shield-nose-snake' and country_code = 'ao'; -- Angola
delete from species_countries where species_id = 'shield-nose-snake' and country_code = 'zm'; -- Zambia
delete from species_countries where species_id = 'desert-black-snake' and country_code = 'dz'; -- Algeria
delete from species_countries where species_id = 'desert-black-snake' and country_code = 'ly'; -- Libya
delete from species_countries where species_id = 'desert-black-snake' and country_code = 'ma'; -- Morocco
delete from species_countries where species_id = 'desert-black-snake' and country_code = 'om'; -- Oman
delete from species_countries where species_id = 'desert-black-snake' and country_code = 'tn'; -- Tunisia
delete from species_countries where species_id = 'desert-black-snake' and country_code = 'ae'; -- United Arab Emirates
delete from species_countries where species_id = 'desert-black-snake' and country_code = 'ye'; -- Yemen
delete from species_countries where species_id = 'rinkhals' and country_code = 'ao'; -- Angola
delete from species_countries where species_id = 'rinkhals' and country_code = 'bw'; -- Botswana
delete from species_countries where species_id = 'rinkhals' and country_code = 'mz'; -- Mozambique
delete from species_countries where species_id = 'rinkhals' and country_code = 'na'; -- Namibia
delete from species_countries where species_id = 'rinkhals' and country_code = 'zm'; -- Zambia
delete from species_countries where species_id = 'angolan-garter-snake' and country_code = 'za'; -- South Africa
delete from species_countries where species_id = 'olive-sea-snake' and country_code = 'in'; -- India
delete from species_countries where species_id = 'olive-sea-snake' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'olive-sea-snake' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'olive-sea-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'olive-sea-snake' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'spine-tailed-sea-snake' and country_code = 'in'; -- India
delete from species_countries where species_id = 'spine-tailed-sea-snake' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'spine-tailed-sea-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'spine-tailed-sea-snake' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'elegant-sea-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'yellow-sea-snake' and country_code = 'au'; -- Australia
delete from species_countries where species_id = 'yellow-sea-snake' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'yellow-sea-snake' and country_code = 'mg'; -- Madagascar
delete from species_countries where species_id = 'yellow-sea-snake' and country_code = 'za'; -- South Africa
delete from species_countries where species_id = 'annulated-sea-snake' and country_code = 'au'; -- Australia
delete from species_countries where species_id = 'annulated-sea-snake' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'spine-bellied-sea-snake' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'spine-bellied-sea-snake' and country_code = 'pg'; -- Papua New Guinea
delete from species_countries where species_id = 'black-headed-sea-snake' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'black-headed-sea-snake' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'black-headed-sea-snake' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'black-headed-sea-snake' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'black-headed-sea-snake' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'persian-gulf-sea-snake' and country_code = 'au'; -- Australia
delete from species_countries where species_id = 'persian-gulf-sea-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'persian-gulf-sea-snake' and country_code = 'mg'; -- Madagascar
delete from species_countries where species_id = 'persian-gulf-sea-snake' and country_code = 'za'; -- South Africa
delete from species_countries where species_id = 'stokess-sea-snake' and country_code = 'pg'; -- Papua New Guinea
delete from species_countries where species_id = 'blue-lipped-sea-krait' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'banded-sea-krait' and country_code = 'pg'; -- Papua New Guinea
delete from species_countries where species_id = 'banded-sea-krait' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'turtle-headed-sea-snake' and country_code = 'in'; -- India
delete from species_countries where species_id = 'turtle-headed-sea-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'turtle-headed-sea-snake' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'turtle-headed-sea-snake' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'turtle-headed-sea-snake' and country_code = 'pg'; -- Papua New Guinea
delete from species_countries where species_id = 'turtle-headed-sea-snake' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'asp-viper' and country_code = 'gr'; -- Greece
delete from species_countries where species_id = 'asp-viper' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'asp-viper' and country_code = 'gb'; -- United Kingdom
delete from species_countries where species_id = 'nose-horned-viper' and country_code = 'fr'; -- France
delete from species_countries where species_id = 'nose-horned-viper' and country_code = 'de'; -- Germany
delete from species_countries where species_id = 'nose-horned-viper' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'nose-horned-viper' and country_code = 'es'; -- Spain
delete from species_countries where species_id = 'nose-horned-viper' and country_code = 'gb'; -- United Kingdom
delete from species_countries where species_id = 'meadow-viper' and country_code = 'af'; -- Afghanistan
delete from species_countries where species_id = 'meadow-viper' and country_code = 'de'; -- Germany
delete from species_countries where species_id = 'meadow-viper' and country_code = 'kz'; -- Kazakhstan
delete from species_countries where species_id = 'meadow-viper' and country_code = 'kg'; -- Kyrgyzstan
delete from species_countries where species_id = 'meadow-viper' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'meadow-viper' and country_code = 'es'; -- Spain
delete from species_countries where species_id = 'meadow-viper' and country_code = 'tj'; -- Tajikistan
delete from species_countries where species_id = 'meadow-viper' and country_code = 'tm'; -- Turkmenistan
delete from species_countries where species_id = 'meadow-viper' and country_code = 'gb'; -- United Kingdom
delete from species_countries where species_id = 'meadow-viper' and country_code = 'uz'; -- Uzbekistan
delete from species_countries where species_id = 'latastes-viper' and country_code = 'cm'; -- Cameroon
delete from species_countries where species_id = 'latastes-viper' and country_code = 'gh'; -- Ghana
delete from species_countries where species_id = 'latastes-viper' and country_code = 'ke'; -- Kenya
delete from species_countries where species_id = 'latastes-viper' and country_code = 'ng'; -- Nigeria
delete from species_countries where species_id = 'latastes-viper' and country_code = 'za'; -- South Africa
delete from species_countries where species_id = 'latastes-viper' and country_code = 'tz'; -- Tanzania
delete from species_countries where species_id = 'caucasus-viper' and country_code = 'am'; -- Armenia
delete from species_countries where species_id = 'steppe-viper' and country_code = 'af'; -- Afghanistan
delete from species_countries where species_id = 'steppe-viper' and country_code = 'fr'; -- France
delete from species_countries where species_id = 'steppe-viper' and country_code = 'de'; -- Germany
delete from species_countries where species_id = 'steppe-viper' and country_code = 'gr'; -- Greece
delete from species_countries where species_id = 'steppe-viper' and country_code = 'it'; -- Italy
delete from species_countries where species_id = 'steppe-viper' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'steppe-viper' and country_code = 'es'; -- Spain
delete from species_countries where species_id = 'steppe-viper' and country_code = 'tm'; -- Turkmenistan
delete from species_countries where species_id = 'steppe-viper' and country_code = 'gb'; -- United Kingdom
delete from species_countries where species_id = 'levantine-viper' and country_code = 'il'; -- Israel
delete from species_countries where species_id = 'levantine-viper' and country_code = 'om'; -- Oman
delete from species_countries where species_id = 'levantine-viper' and country_code = 'sa'; -- Saudi Arabia
delete from species_countries where species_id = 'levantine-viper' and country_code = 'ae'; -- United Arab Emirates
delete from species_countries where species_id = 'moorish-viper' and country_code = 'eg'; -- Egypt
delete from species_countries where species_id = 'moorish-viper' and country_code = 'ly'; -- Libya
delete from species_countries where species_id = 'eastern-russells-viper' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'eastern-russells-viper' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'eastern-russells-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'eastern-russells-viper' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'eastern-russells-viper' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'west-african-saw-scaled-viper' and country_code = 'cm'; -- Cameroon
delete from species_countries where species_id = 'egyptian-saw-scaled-viper' and country_code = 'om'; -- Oman
delete from species_countries where species_id = 'egyptian-saw-scaled-viper' and country_code = 'ae'; -- United Arab Emirates
delete from species_countries where species_id = 'white-bellied-saw-scaled-viper' and country_code = 'cm'; -- Cameroon
delete from species_countries where species_id = 'white-bellied-saw-scaled-viper' and country_code = 'gh'; -- Ghana
delete from species_countries where species_id = 'painted-saw-scaled-viper' and country_code = 'ae'; -- United Arab Emirates
delete from species_countries where species_id = 'west-african-gaboon-viper' and country_code = 'cm'; -- Cameroon
delete from species_countries where species_id = 'west-african-gaboon-viper' and country_code = 'ng'; -- Nigeria
delete from species_countries where species_id = 'berg-adder' and country_code = 'ao'; -- Angola
delete from species_countries where species_id = 'berg-adder' and country_code = 'bw'; -- Botswana
delete from species_countries where species_id = 'berg-adder' and country_code = 'na'; -- Namibia
delete from species_countries where species_id = 'berg-adder' and country_code = 'zm'; -- Zambia
delete from species_countries where species_id = 'horned-adder' and country_code = 'mz'; -- Mozambique
delete from species_countries where species_id = 'many-horned-adder' and country_code = 'ao'; -- Angola
delete from species_countries where species_id = 'many-horned-adder' and country_code = 'bw'; -- Botswana
delete from species_countries where species_id = 'many-horned-adder' and country_code = 'mz'; -- Mozambique
delete from species_countries where species_id = 'many-horned-adder' and country_code = 'zm'; -- Zambia
delete from species_countries where species_id = 'many-horned-adder' and country_code = 'zw'; -- Zimbabwe
delete from species_countries where species_id = 'peringueys-adder' and country_code = 'na'; -- Namibia
delete from species_countries where species_id = 'hairy-bush-viper' and country_code = 'ao'; -- Angola
delete from species_countries where species_id = 'hairy-bush-viper' and country_code = 'cm'; -- Cameroon
delete from species_countries where species_id = 'great-lakes-bush-viper' and country_code = 'ao'; -- Angola
delete from species_countries where species_id = 'great-lakes-bush-viper' and country_code = 'cm'; -- Cameroon
delete from species_countries where species_id = 'jararaca' and country_code = 'bo'; -- Bolivia
delete from species_countries where species_id = 'jararaca' and country_code = 'co'; -- Colombia
delete from species_countries where species_id = 'jararaca' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'jararaca' and country_code = 'gf'; -- French Guiana
delete from species_countries where species_id = 'jararaca' and country_code = 'gy'; -- Guyana
delete from species_countries where species_id = 'jararaca' and country_code = 'pe'; -- Peru
delete from species_countries where species_id = 'jararaca' and country_code = 'sr'; -- Suriname
delete from species_countries where species_id = 'jararaca' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'jararaca' and country_code = 've'; -- Venezuela
delete from species_countries where species_id = 'jararacussu' and country_code = 'bo'; -- Bolivia
delete from species_countries where species_id = 'jararacussu' and country_code = 'co'; -- Colombia
delete from species_countries where species_id = 'jararacussu' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'jararacussu' and country_code = 'gf'; -- French Guiana
delete from species_countries where species_id = 'jararacussu' and country_code = 'gy'; -- Guyana
delete from species_countries where species_id = 'jararacussu' and country_code = 'pe'; -- Peru
delete from species_countries where species_id = 'jararacussu' and country_code = 'sr'; -- Suriname
delete from species_countries where species_id = 'jararacussu' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'jararacussu' and country_code = 've'; -- Venezuela
delete from species_countries where species_id = 'urutu' and country_code = 'bo'; -- Bolivia
delete from species_countries where species_id = 'urutu' and country_code = 'co'; -- Colombia
delete from species_countries where species_id = 'urutu' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'urutu' and country_code = 'gf'; -- French Guiana
delete from species_countries where species_id = 'urutu' and country_code = 'gy'; -- Guyana
delete from species_countries where species_id = 'urutu' and country_code = 'pe'; -- Peru
delete from species_countries where species_id = 'urutu' and country_code = 'sr'; -- Suriname
delete from species_countries where species_id = 'urutu' and country_code = 've'; -- Venezuela
delete from species_countries where species_id = 'common-lancehead' and country_code = 'ar'; -- Argentina
delete from species_countries where species_id = 'common-lancehead' and country_code = 'py'; -- Paraguay
delete from species_countries where species_id = 'common-lancehead' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'neuwieds-lancehead' and country_code = 'bo'; -- Bolivia
delete from species_countries where species_id = 'neuwieds-lancehead' and country_code = 'co'; -- Colombia
delete from species_countries where species_id = 'neuwieds-lancehead' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'neuwieds-lancehead' and country_code = 'gf'; -- French Guiana
delete from species_countries where species_id = 'neuwieds-lancehead' and country_code = 'gy'; -- Guyana
delete from species_countries where species_id = 'neuwieds-lancehead' and country_code = 'py'; -- Paraguay
delete from species_countries where species_id = 'neuwieds-lancehead' and country_code = 'pe'; -- Peru
delete from species_countries where species_id = 'neuwieds-lancehead' and country_code = 'sr'; -- Suriname
delete from species_countries where species_id = 'neuwieds-lancehead' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'neuwieds-lancehead' and country_code = 've'; -- Venezuela
delete from species_countries where species_id = 'eyelash-viper' and country_code = 'bz'; -- Belize
delete from species_countries where species_id = 'eyelash-viper' and country_code = 'cr'; -- Costa Rica
delete from species_countries where species_id = 'eyelash-viper' and country_code = 'gt'; -- Guatemala
delete from species_countries where species_id = 'eyelash-viper' and country_code = 'hn'; -- Honduras
delete from species_countries where species_id = 'eyelash-viper' and country_code = 'mx'; -- Mexico
delete from species_countries where species_id = 'eyelash-viper' and country_code = 'ni'; -- Nicaragua
delete from species_countries where species_id = 'eyelash-viper' and country_code = 'pa'; -- Panama
delete from species_countries where species_id = 'black-speckled-palm-pit-viper' and country_code = 'bz'; -- Belize
delete from species_countries where species_id = 'black-speckled-palm-pit-viper' and country_code = 'gt'; -- Guatemala
delete from species_countries where species_id = 'black-speckled-palm-pit-viper' and country_code = 'hn'; -- Honduras
delete from species_countries where species_id = 'black-speckled-palm-pit-viper' and country_code = 'mx'; -- Mexico
delete from species_countries where species_id = 'black-speckled-palm-pit-viper' and country_code = 'ni'; -- Nicaragua
delete from species_countries where species_id = 'godmans-pit-viper' and country_code = 'bz'; -- Belize
delete from species_countries where species_id = 'godmans-pit-viper' and country_code = 'cr'; -- Costa Rica
delete from species_countries where species_id = 'godmans-pit-viper' and country_code = 'hn'; -- Honduras
delete from species_countries where species_id = 'godmans-pit-viper' and country_code = 'ni'; -- Nicaragua
delete from species_countries where species_id = 'godmans-pit-viper' and country_code = 'pa'; -- Panama
delete from species_countries where species_id = 'slender-hognosed-pit-viper' and country_code = 'bz'; -- Belize
delete from species_countries where species_id = 'slender-hognosed-pit-viper' and country_code = 'pa'; -- Panama
delete from species_countries where species_id = 'cantil' and country_code = 'bz'; -- Belize
delete from species_countries where species_id = 'cantil' and country_code = 'cr'; -- Costa Rica
delete from species_countries where species_id = 'cantil' and country_code = 'ni'; -- Nicaragua
delete from species_countries where species_id = 'cantil' and country_code = 'pa'; -- Panama
delete from species_countries where species_id = 'western-rattlesnake' and country_code = 'mx'; -- Mexico
delete from species_countries where species_id = 'tropical-rattlesnake' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'chinese-green-tree-viper' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'chinese-green-tree-viper' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'chinese-green-tree-viper' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'chinese-green-tree-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'chinese-green-tree-viper' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'chinese-green-tree-viper' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'mangrove-pit-viper' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'mangrove-pit-viper' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'mangrove-pit-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'mangrove-pit-viper' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'popes-pit-viper' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'popes-pit-viper' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'popes-pit-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'popes-pit-viper' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'popes-pit-viper' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'red-tailed-pit-viper' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'red-tailed-pit-viper' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'red-tailed-pit-viper' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'red-tailed-pit-viper' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'red-tailed-pit-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'red-tailed-pit-viper' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'red-tailed-pit-viper' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'hagens-pit-viper' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'hagens-pit-viper' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'hagens-pit-viper' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'hagens-pit-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'hagens-pit-viper' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'mountain-pit-viper' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'mountain-pit-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'mountain-pit-viper' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'brown-spotted-pit-viper' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'brown-spotted-pit-viper' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'brown-spotted-pit-viper' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'brown-spotted-pit-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'brown-spotted-pit-viper' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'japanese-mamushi' and country_code = 'cn'; -- China
delete from species_countries where species_id = 'short-tailed-mamushi' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'short-tailed-mamushi' and country_code = 'tw'; -- Taiwan
delete from species_countries where species_id = 'central-asian-pit-viper' and country_code = 'af'; -- Afghanistan
delete from species_countries where species_id = 'central-asian-pit-viper' and country_code = 'kz'; -- Kazakhstan
delete from species_countries where species_id = 'central-asian-pit-viper' and country_code = 'kg'; -- Kyrgyzstan
delete from species_countries where species_id = 'central-asian-pit-viper' and country_code = 'tj'; -- Tajikistan
delete from species_countries where species_id = 'central-asian-pit-viper' and country_code = 'tm'; -- Turkmenistan
delete from species_countries where species_id = 'central-asian-pit-viper' and country_code = 'uz'; -- Uzbekistan
delete from species_countries where species_id = 'hundred-pace-viper' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'hundred-pace-viper' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'hundred-pace-viper' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'hundred-pace-viper' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'hundred-pace-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'hundred-pace-viper' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'hundred-pace-viper' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'feas-viper' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'feas-viper' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'feas-viper' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'feas-viper' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'feas-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'feas-viper' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'feas-viper' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'rhombic-night-adder' and country_code = 'gh'; -- Ghana
delete from species_countries where species_id = 'persian-horned-viper' and country_code = 'il'; -- Israel
delete from species_countries where species_id = 'persian-horned-viper' and country_code = 'ye'; -- Yemen
delete from species_countries where species_id = 'sahara-sand-viper' and country_code = 'jo'; -- Jordan
delete from species_countries where species_id = 'sahara-sand-viper' and country_code = 'om'; -- Oman
delete from species_countries where species_id = 'sahara-sand-viper' and country_code = 'sa'; -- Saudi Arabia
delete from species_countries where species_id = 'sahara-sand-viper' and country_code = 'ae'; -- United Arab Emirates
delete from species_countries where species_id = 'sahara-sand-viper' and country_code = 'ye'; -- Yemen
delete from species_countries where species_id = 'vine-snake' and country_code = 'ar'; -- Argentina
delete from species_countries where species_id = 'vine-snake' and country_code = 'py'; -- Paraguay
delete from species_countries where species_id = 'vine-snake' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'green-vine-snake' and country_code = 'ar'; -- Argentina
delete from species_countries where species_id = 'green-vine-snake' and country_code = 'py'; -- Paraguay
delete from species_countries where species_id = 'green-vine-snake' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'long-nosed-vine-snake' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'long-nosed-vine-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'long-nosed-vine-snake' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'long-nosed-vine-snake' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'long-nosed-vine-snake' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'long-nosed-vine-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'long-nosed-vine-snake' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'long-nosed-vine-snake' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'long-nosed-vine-snake' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'brown-vine-snake' and country_code = 'bd'; -- Bangladesh
delete from species_countries where species_id = 'brown-vine-snake' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'brown-vine-snake' and country_code = 'in'; -- India
delete from species_countries where species_id = 'brown-vine-snake' and country_code = 'np'; -- Nepal
delete from species_countries where species_id = 'brown-vine-snake' and country_code = 'pk'; -- Pakistan
delete from species_countries where species_id = 'common-vine-snake' and country_code = 'et'; -- Ethiopia
delete from species_countries where species_id = 'common-vine-snake' and country_code = 'ke'; -- Kenya
delete from species_countries where species_id = 'common-vine-snake' and country_code = 'tz'; -- Tanzania
delete from species_countries where species_id = 'common-vine-snake' and country_code = 'ug'; -- Uganda
delete from species_countries where species_id = 'keel-bellied-whip-snake' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'keel-bellied-whip-snake' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'barred-tree-snake' and country_code = 'bd'; -- Bangladesh
delete from species_countries where species_id = 'barred-tree-snake' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'barred-tree-snake' and country_code = 'pk'; -- Pakistan
delete from species_countries where species_id = 'dog-toothed-cat-snake' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'common-cat-snake' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'tawny-cat-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'tawny-cat-snake' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'banded-flying-snake' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'banded-flying-snake' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'banded-flying-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'banded-flying-snake' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'golden-flying-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'golden-flying-snake' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'plains-garter-snake' and country_code = 'mx'; -- Mexico
delete from species_countries where species_id = 'aesculapian-snake' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'four-lined-snake' and country_code = 'fr'; -- France
delete from species_countries where species_id = 'four-lined-snake' and country_code = 'de'; -- Germany
delete from species_countries where species_id = 'four-lined-snake' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'four-lined-snake' and country_code = 'es'; -- Spain
delete from species_countries where species_id = 'four-lined-snake' and country_code = 'gb'; -- United Kingdom
delete from species_countries where species_id = 'leopard-snake' and country_code = 'fr'; -- France
delete from species_countries where species_id = 'leopard-snake' and country_code = 'de'; -- Germany
delete from species_countries where species_id = 'leopard-snake' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'leopard-snake' and country_code = 'es'; -- Spain
delete from species_countries where species_id = 'leopard-snake' and country_code = 'gb'; -- United Kingdom
delete from species_countries where species_id = 'grass-snake' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'grass-snake' and country_code = 'es'; -- Spain
delete from species_countries where species_id = 'grass-snake' and country_code = 'gb'; -- United Kingdom
delete from species_countries where species_id = 'dice-snake' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'dice-snake' and country_code = 'es'; -- Spain
delete from species_countries where species_id = 'dice-snake' and country_code = 'gb'; -- United Kingdom
delete from species_countries where species_id = 'viperine-water-snake' and country_code = 'de'; -- Germany
delete from species_countries where species_id = 'viperine-water-snake' and country_code = 'gr'; -- Greece
delete from species_countries where species_id = 'viperine-water-snake' and country_code = 'gb'; -- United Kingdom
delete from species_countries where species_id = 'barred-grass-snake' and country_code = 'gr'; -- Greece
delete from species_countries where species_id = 'barred-grass-snake' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'northern-water-snake' and country_code = 'mx'; -- Mexico
delete from species_countries where species_id = 'red-banded-snake' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'malayan-wolf-snake' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'malayan-wolf-snake' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'malayan-wolf-snake' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'malayan-wolf-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'malayan-wolf-snake' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'indian-wolf-snake' and country_code = 'pk'; -- Pakistan
delete from species_countries where species_id = 'indian-wolf-snake' and country_code = 'lk'; -- Sri Lanka
delete from species_countries where species_id = 'common-kukri-snake' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'common-kukri-snake' and country_code = 'np'; -- Nepal
delete from species_countries where species_id = 'common-kukri-snake' and country_code = 'pk'; -- Pakistan
delete from species_countries where species_id = 'russells-kukri-snake' and country_code = 'bd'; -- Bangladesh
delete from species_countries where species_id = 'russells-kukri-snake' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'russells-kukri-snake' and country_code = 'np'; -- Nepal
delete from species_countries where species_id = 'striped-kukri-snake' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'striped-kukri-snake' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'striped-kukri-snake' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'striped-kukri-snake' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'striped-kukri-snake' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'banded-kukri-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'banded-kukri-snake' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'banded-kukri-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'banded-kukri-snake' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'javan-file-snake' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'javan-file-snake' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'javan-file-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'javan-file-snake' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'little-file-snake' and country_code = 'jp'; -- Japan
delete from species_countries where species_id = 'dog-faced-water-snake' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'dog-faced-water-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'dog-faced-water-snake' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'dog-faced-water-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'dog-faced-water-snake' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'dog-faced-water-snake' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'puff-faced-water-snake' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'puff-faced-water-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'banded-mangrove-snake' and country_code = 'pg'; -- Papua New Guinea
delete from species_countries where species_id = 'common-mock-viper' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'common-mock-viper' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'common-mock-viper' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'common-mock-viper' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'common-mock-viper' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'common-mock-viper' and country_code = 'vn'; -- Vietnam
delete from species_countries where species_id = 'montpellier-snake' and country_code = 'eg'; -- Egypt
delete from species_countries where species_id = 'montpellier-snake' and country_code = 'de'; -- Germany
delete from species_countries where species_id = 'montpellier-snake' and country_code = 'gr'; -- Greece
delete from species_countries where species_id = 'montpellier-snake' and country_code = 'ly'; -- Libya
delete from species_countries where species_id = 'montpellier-snake' and country_code = 'tr'; -- Turkey
delete from species_countries where species_id = 'montpellier-snake' and country_code = 'gb'; -- United Kingdom
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'ao'; -- Angola
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'bw'; -- Botswana
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'cm'; -- Cameroon
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'cd'; -- DR Congo
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'et'; -- Ethiopia
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'ke'; -- Kenya
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'mz'; -- Mozambique
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'na'; -- Namibia
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'za'; -- South Africa
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'ug'; -- Uganda
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'zm'; -- Zambia
delete from species_countries where species_id = 'olive-grass-snake' and country_code = 'zw'; -- Zimbabwe
delete from species_countries where species_id = 'schokari-sand-snake' and country_code = 'tn'; -- Tunisia
delete from species_countries where species_id = 'fork-marked-sand-snake' and country_code = 'bd'; -- Bangladesh
delete from species_countries where species_id = 'fork-marked-sand-snake' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'fork-marked-sand-snake' and country_code = 'il'; -- Israel
delete from species_countries where species_id = 'fork-marked-sand-snake' and country_code = 'jo'; -- Jordan
delete from species_countries where species_id = 'fork-marked-sand-snake' and country_code = 'np'; -- Nepal
delete from species_countries where species_id = 'fork-marked-sand-snake' and country_code = 'om'; -- Oman
delete from species_countries where species_id = 'fork-marked-sand-snake' and country_code = 'sa'; -- Saudi Arabia
delete from species_countries where species_id = 'fork-marked-sand-snake' and country_code = 'lk'; -- Sri Lanka
delete from species_countries where species_id = 'fork-marked-sand-snake' and country_code = 'ae'; -- United Arab Emirates
delete from species_countries where species_id = 'fork-marked-sand-snake' and country_code = 'ye'; -- Yemen
delete from species_countries where species_id = 'egg-eating-snake' and country_code = 'ao'; -- Angola
delete from species_countries where species_id = 'egg-eating-snake' and country_code = 'bw'; -- Botswana
delete from species_countries where species_id = 'egg-eating-snake' and country_code = 'na'; -- Namibia
delete from species_countries where species_id = 'common-slug-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'common-slug-snake' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'white-spotted-slug-snake' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'white-spotted-slug-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'brahminy-worm-snake' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'brahminy-worm-snake' and country_code = 'in'; -- India
delete from species_countries where species_id = 'brahminy-worm-snake' and country_code = 'np'; -- Nepal
delete from species_countries where species_id = 'brahminy-worm-snake' and country_code = 'pk'; -- Pakistan
delete from species_countries where species_id = 'brahminy-worm-snake' and country_code = 'lk'; -- Sri Lanka
delete from species_countries where species_id = 'flowerpot-snake' and country_code = 'bd'; -- Bangladesh
delete from species_countries where species_id = 'flowerpot-snake' and country_code = 'bt'; -- Bhutan
delete from species_countries where species_id = 'flowerpot-snake' and country_code = 'np'; -- Nepal
delete from species_countries where species_id = 'flowerpot-snake' and country_code = 'lk'; -- Sri Lanka
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'fr'; -- France
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'de'; -- Germany
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'il'; -- Israel
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'it'; -- Italy
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'jo'; -- Jordan
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'om'; -- Oman
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'pt'; -- Portugal
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'sa'; -- Saudi Arabia
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'es'; -- Spain
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'ae'; -- United Arab Emirates
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'gb'; -- United Kingdom
delete from species_countries where species_id = 'common-blind-snake' and country_code = 'ye'; -- Yemen
delete from species_countries where species_id = 'mexican-burrowing-python' and country_code = 'bz'; -- Belize
delete from species_countries where species_id = 'mexican-burrowing-python' and country_code = 'pa'; -- Panama
delete from species_countries where species_id = 'water-python' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'blood-python' and country_code = 'kh'; -- Cambodia
delete from species_countries where species_id = 'blood-python' and country_code = 'la'; -- Laos
delete from species_countries where species_id = 'blood-python' and country_code = 'mm'; -- Myanmar
delete from species_countries where species_id = 'blood-python' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'blood-python' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'short-tailed-python' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'short-tailed-python' and country_code = 'sg'; -- Singapore
delete from species_countries where species_id = 'short-tailed-python' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'timor-python' and country_code = 'tl'; -- Timor-Leste
delete from species_countries where species_id = 'common-boa' and country_code = 'ar'; -- Argentina
delete from species_countries where species_id = 'common-boa' and country_code = 'bo'; -- Bolivia
delete from species_countries where species_id = 'common-boa' and country_code = 'br'; -- Brazil
delete from species_countries where species_id = 'common-boa' and country_code = 'gf'; -- French Guiana
delete from species_countries where species_id = 'common-boa' and country_code = 'gy'; -- Guyana
delete from species_countries where species_id = 'common-boa' and country_code = 'py'; -- Paraguay
delete from species_countries where species_id = 'common-boa' and country_code = 'pe'; -- Peru
delete from species_countries where species_id = 'common-boa' and country_code = 'sr'; -- Suriname
delete from species_countries where species_id = 'common-boa' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'common-boa' and country_code = 've'; -- Venezuela
delete from species_countries where species_id = 'central-american-tree-boa' and country_code = 'ar'; -- Argentina
delete from species_countries where species_id = 'central-american-tree-boa' and country_code = 'bo'; -- Bolivia
delete from species_countries where species_id = 'central-american-tree-boa' and country_code = 'br'; -- Brazil
delete from species_countries where species_id = 'central-american-tree-boa' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'central-american-tree-boa' and country_code = 'gf'; -- French Guiana
delete from species_countries where species_id = 'central-american-tree-boa' and country_code = 'gy'; -- Guyana
delete from species_countries where species_id = 'central-american-tree-boa' and country_code = 'py'; -- Paraguay
delete from species_countries where species_id = 'central-american-tree-boa' and country_code = 'pe'; -- Peru
delete from species_countries where species_id = 'central-american-tree-boa' and country_code = 'sr'; -- Suriname
delete from species_countries where species_id = 'central-american-tree-boa' and country_code = 'uy'; -- Uruguay
delete from species_countries where species_id = 'kenyan-sand-boa' and country_code = 'ug'; -- Uganda
delete from species_countries where species_id = 'dark-spotted-anaconda' and country_code = 'bo'; -- Bolivia
delete from species_countries where species_id = 'dark-spotted-anaconda' and country_code = 'co'; -- Colombia
delete from species_countries where species_id = 'dark-spotted-anaconda' and country_code = 'ec'; -- Ecuador
delete from species_countries where species_id = 'dark-spotted-anaconda' and country_code = 'pe'; -- Peru
delete from species_countries where species_id = 'dark-spotted-anaconda' and country_code = 've'; -- Venezuela
delete from species_countries where species_id = 'fox-snake' and country_code = 'mx'; -- Mexico
delete from species_countries where species_id = 'dwarf-sand-boa' and country_code = 'kg'; -- Kyrgyzstan
delete from species_countries where species_id = 'dwarf-sand-boa' and country_code = 'tj'; -- Tajikistan
delete from species_countries where species_id = 'amazon-basin-emerald-tree-boa' and country_code = 've'; -- Venezuela
delete from species_countries where species_id = 'dubois-sea-snake' and country_code = 'ph'; -- Philippines
delete from species_countries where species_id = 'belchers-sea-snake' and country_code = 'th'; -- Thailand
delete from species_countries where species_id = 'hardwicks-sea-snake' and country_code = 'my'; -- Malaysia
delete from species_countries where species_id = 'olive-headed-sea-snake' and country_code = 'id'; -- Indonesia
delete from species_countries where species_id = 'olive-headed-sea-snake' and country_code = 'ph'; -- Philippines

-- 2. Add the 529 country links the correction adds.
insert into species_countries (species_id, country_code) values ('king-cobra', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('king-cobra', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('king-cobra', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('king-cobra', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('king-cobra', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('indian-cobra', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('indian-cobra', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('indian-cobra', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('indian-cobra', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('indian-cobra', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('indian-cobra', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('monocled-cobra', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('monocled-cobra', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('monocled-cobra', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('monocled-cobra', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('common-krait', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('common-krait', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('common-krait', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('common-krait', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('common-krait', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('many-banded-krait', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('many-banded-krait', 'tw') on conflict do nothing; -- Taiwan
insert into species_countries (species_id, country_code) values ('banded-krait', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('banded-krait', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('banded-krait', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('banded-krait', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('banded-krait', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('saw-scaled-viper', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('saw-scaled-viper', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('saw-scaled-viper', 'tj') on conflict do nothing; -- Tajikistan
insert into species_countries (species_id, country_code) values ('saw-scaled-viper', 'tm') on conflict do nothing; -- Turkmenistan
insert into species_countries (species_id, country_code) values ('saw-scaled-viper', 'uz') on conflict do nothing; -- Uzbekistan
insert into species_countries (species_id, country_code) values ('common-death-adder', 'pg') on conflict do nothing; -- Papua New Guinea
insert into species_countries (species_id, country_code) values ('beaked-sea-snake', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('beaked-sea-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('beaked-sea-snake', 'my') on conflict do nothing; -- Malaysia
insert into species_countries (species_id, country_code) values ('beaked-sea-snake', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('beaked-sea-snake', 'om') on conflict do nothing; -- Oman
insert into species_countries (species_id, country_code) values ('beaked-sea-snake', 'sg') on conflict do nothing; -- Singapore
insert into species_countries (species_id, country_code) values ('beaked-sea-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('beaked-sea-snake', 'th') on conflict do nothing; -- Thailand
insert into species_countries (species_id, country_code) values ('beaked-sea-snake', 'ae') on conflict do nothing; -- United Arab Emirates
insert into species_countries (species_id, country_code) values ('beaked-sea-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'co') on conflict do nothing; -- Colombia
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'cr') on conflict do nothing; -- Costa Rica
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'ec') on conflict do nothing; -- Ecuador
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'et') on conflict do nothing; -- Ethiopia
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'gt') on conflict do nothing; -- Guatemala
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'hn') on conflict do nothing; -- Honduras
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'mg') on conflict do nothing; -- Madagascar
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'my') on conflict do nothing; -- Malaysia
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'mx') on conflict do nothing; -- Mexico
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'mz') on conflict do nothing; -- Mozambique
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'nc') on conflict do nothing; -- New Caledonia
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'ni') on conflict do nothing; -- Nicaragua
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'om') on conflict do nothing; -- Oman
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'pa') on conflict do nothing; -- Panama
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'pe') on conflict do nothing; -- Peru
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'sg') on conflict do nothing; -- Singapore
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'za') on conflict do nothing; -- South Africa
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'kr') on conflict do nothing; -- South Korea
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'tz') on conflict do nothing; -- Tanzania
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'ae') on conflict do nothing; -- United Arab Emirates
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'us') on conflict do nothing; -- United States
insert into species_countries (species_id, country_code) values ('yellow-bellied-sea-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('forest-cobra', 'ao') on conflict do nothing; -- Angola
insert into species_countries (species_id, country_code) values ('forest-cobra', 'cd') on conflict do nothing; -- DR Congo
insert into species_countries (species_id, country_code) values ('eastern-green-mamba', 'cd') on conflict do nothing; -- DR Congo
insert into species_countries (species_id, country_code) values ('eastern-green-mamba', 'mz') on conflict do nothing; -- Mozambique
insert into species_countries (species_id, country_code) values ('eastern-green-mamba', 'zw') on conflict do nothing; -- Zimbabwe
insert into species_countries (species_id, country_code) values ('gaboon-viper', 'ao') on conflict do nothing; -- Angola
insert into species_countries (species_id, country_code) values ('gaboon-viper', 'cd') on conflict do nothing; -- DR Congo
insert into species_countries (species_id, country_code) values ('gaboon-viper', 'mz') on conflict do nothing; -- Mozambique
insert into species_countries (species_id, country_code) values ('gaboon-viper', 'ug') on conflict do nothing; -- Uganda
insert into species_countries (species_id, country_code) values ('gaboon-viper', 'zm') on conflict do nothing; -- Zambia
insert into species_countries (species_id, country_code) values ('gaboon-viper', 'zw') on conflict do nothing; -- Zimbabwe
insert into species_countries (species_id, country_code) values ('puff-adder', 'ma') on conflict do nothing; -- Morocco
insert into species_countries (species_id, country_code) values ('egyptian-cobra', 'cm') on conflict do nothing; -- Cameroon
insert into species_countries (species_id, country_code) values ('egyptian-cobra', 'cd') on conflict do nothing; -- DR Congo
insert into species_countries (species_id, country_code) values ('egyptian-cobra', 'et') on conflict do nothing; -- Ethiopia
insert into species_countries (species_id, country_code) values ('egyptian-cobra', 'ke') on conflict do nothing; -- Kenya
insert into species_countries (species_id, country_code) values ('egyptian-cobra', 'ng') on conflict do nothing; -- Nigeria
insert into species_countries (species_id, country_code) values ('egyptian-cobra', 'tz') on conflict do nothing; -- Tanzania
insert into species_countries (species_id, country_code) values ('egyptian-cobra', 'ug') on conflict do nothing; -- Uganda
insert into species_countries (species_id, country_code) values ('egyptian-cobra', 'zw') on conflict do nothing; -- Zimbabwe
insert into species_countries (species_id, country_code) values ('mozambique-spitting-cobra', 'cd') on conflict do nothing; -- DR Congo
insert into species_countries (species_id, country_code) values ('mozambique-spitting-cobra', 'tz') on conflict do nothing; -- Tanzania
insert into species_countries (species_id, country_code) values ('white-lipped-pit-viper', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('white-lipped-pit-viper', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('white-lipped-pit-viper', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('eastern-copperhead', 'mx') on conflict do nothing; -- Mexico
insert into species_countries (species_id, country_code) values ('common-european-adder', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('common-european-adder', 'kz') on conflict do nothing; -- Kazakhstan
insert into species_countries (species_id, country_code) values ('common-european-adder', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('common-european-adder', 'tr') on conflict do nothing; -- Turkey
insert into species_countries (species_id, country_code) values ('timber-rattlesnake', 'ca') on conflict do nothing; -- Canada
insert into species_countries (species_id, country_code) values ('paradise-flying-snake', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('ball-python', 'gh') on conflict do nothing; -- Ghana
insert into species_countries (species_id, country_code) values ('ball-python', 'ng') on conflict do nothing; -- Nigeria
insert into species_countries (species_id, country_code) values ('ball-python', 'ug') on conflict do nothing; -- Uganda
insert into species_countries (species_id, country_code) values ('burmese-python', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('burmese-python', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('burmese-python', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('burmese-python', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('burmese-python', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('burmese-python', 'us') on conflict do nothing; -- United States
insert into species_countries (species_id, country_code) values ('reticulated-python', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('reticulated-python', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('reticulated-python', 'tl') on conflict do nothing; -- Timor-Leste
insert into species_countries (species_id, country_code) values ('african-rock-python', 'us') on conflict do nothing; -- United States
insert into species_countries (species_id, country_code) values ('boa-constrictor', 'hn') on conflict do nothing; -- Honduras
insert into species_countries (species_id, country_code) values ('boa-constrictor', 'us') on conflict do nothing; -- United States
insert into species_countries (species_id, country_code) values ('corn-snake', 'br') on conflict do nothing; -- Brazil
insert into species_countries (species_id, country_code) values ('oriental-rat-snake', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('oriental-rat-snake', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('oriental-rat-snake', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('oriental-rat-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('oriental-rat-snake', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('oriental-rat-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('oriental-rat-snake', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('oriental-rat-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('oriental-rat-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('oriental-rat-snake', 'tw') on conflict do nothing; -- Taiwan
insert into species_countries (species_id, country_code) values ('oriental-rat-snake', 'tm') on conflict do nothing; -- Turkmenistan
insert into species_countries (species_id, country_code) values ('milk-snake', 'ca') on conflict do nothing; -- Canada
insert into species_countries (species_id, country_code) values ('milk-snake', 'us') on conflict do nothing; -- United States
insert into species_countries (species_id, country_code) values ('common-wolf-snake', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('common-wolf-snake', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('common-wolf-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('common-wolf-snake', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('common-wolf-snake', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('common-wolf-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('common-wolf-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('checkered-keelback', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('checkered-keelback', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('checkered-keelback', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('checkered-keelback', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('checkered-keelback', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('checkered-keelback', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('checkered-keelback', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('checkered-keelback', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('red-sand-boa', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('red-sand-boa', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'bs') on conflict do nothing; -- Bahamas
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'bz') on conflict do nothing; -- Belize
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'kh') on conflict do nothing; -- Cambodia
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'cm') on conflict do nothing; -- Cameroon
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'cr') on conflict do nothing; -- Costa Rica
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'cu') on conflict do nothing; -- Cuba
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'cd') on conflict do nothing; -- DR Congo
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'ec') on conflict do nothing; -- Ecuador
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'eg') on conflict do nothing; -- Egypt
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'gt') on conflict do nothing; -- Guatemala
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'hn') on conflict do nothing; -- Honduras
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'jp') on conflict do nothing; -- Japan
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'la') on conflict do nothing; -- Laos
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'ly') on conflict do nothing; -- Libya
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'mg') on conflict do nothing; -- Madagascar
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'mx') on conflict do nothing; -- Mexico
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'mz') on conflict do nothing; -- Mozambique
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'nc') on conflict do nothing; -- New Caledonia
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'ni') on conflict do nothing; -- Nicaragua
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'om') on conflict do nothing; -- Oman
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'pt') on conflict do nothing; -- Portugal
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'sa') on conflict do nothing; -- Saudi Arabia
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'sg') on conflict do nothing; -- Singapore
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'za') on conflict do nothing; -- South Africa
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'es') on conflict do nothing; -- Spain
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'tw') on conflict do nothing; -- Taiwan
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'tz') on conflict do nothing; -- Tanzania
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'tl') on conflict do nothing; -- Timor-Leste
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'ae') on conflict do nothing; -- United Arab Emirates
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'us') on conflict do nothing; -- United States
insert into species_countries (species_id, country_code) values ('brahminy-blind-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('rough-green-snake', 'mx') on conflict do nothing; -- Mexico
insert into species_countries (species_id, country_code) values ('central-asian-cobra', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('central-asian-cobra', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('central-asian-cobra', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('chinese-cobra', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('jamesons-mamba', 'ao') on conflict do nothing; -- Angola
insert into species_countries (species_id, country_code) values ('jamesons-mamba', 'ke') on conflict do nothing; -- Kenya
insert into species_countries (species_id, country_code) values ('jamesons-mamba', 'ug') on conflict do nothing; -- Uganda
insert into species_countries (species_id, country_code) values ('jamesons-mamba', 'zm') on conflict do nothing; -- Zambia
insert into species_countries (species_id, country_code) values ('northeastern-hill-krait', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('northeastern-hill-krait', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('northeastern-hill-krait', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('northeastern-hill-krait', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('northeastern-hill-krait', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('central-american-coral-snake', 'co') on conflict do nothing; -- Colombia
insert into species_countries (species_id, country_code) values ('aquatic-coral-snake', 'gf') on conflict do nothing; -- French Guiana
insert into species_countries (species_id, country_code) values ('aquatic-coral-snake', 'gy') on conflict do nothing; -- Guyana
insert into species_countries (species_id, country_code) values ('desert-black-snake', 'ps') on conflict do nothing; -- Palestine
insert into species_countries (species_id, country_code) values ('angolan-garter-snake', 'cm') on conflict do nothing; -- Cameroon
insert into species_countries (species_id, country_code) values ('angolan-garter-snake', 'cd') on conflict do nothing; -- DR Congo
insert into species_countries (species_id, country_code) values ('angolan-garter-snake', 'gh') on conflict do nothing; -- Ghana
insert into species_countries (species_id, country_code) values ('angolan-garter-snake', 'ng') on conflict do nothing; -- Nigeria
insert into species_countries (species_id, country_code) values ('olive-sea-snake', 'nc') on conflict do nothing; -- New Caledonia
insert into species_countries (species_id, country_code) values ('spine-tailed-sea-snake', 'kh') on conflict do nothing; -- Cambodia
insert into species_countries (species_id, country_code) values ('spine-tailed-sea-snake', 'sg') on conflict do nothing; -- Singapore
insert into species_countries (species_id, country_code) values ('spine-tailed-sea-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('elegant-sea-snake', 'ph') on conflict do nothing; -- Philippines
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'my') on conflict do nothing; -- Malaysia
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'nc') on conflict do nothing; -- New Caledonia
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'om') on conflict do nothing; -- Oman
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'sg') on conflict do nothing; -- Singapore
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'th') on conflict do nothing; -- Thailand
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'ae') on conflict do nothing; -- United Arab Emirates
insert into species_countries (species_id, country_code) values ('yellow-sea-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('annulated-sea-snake', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('annulated-sea-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('annulated-sea-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('annulated-sea-snake', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('annulated-sea-snake', 'om') on conflict do nothing; -- Oman
insert into species_countries (species_id, country_code) values ('annulated-sea-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('annulated-sea-snake', 'kr') on conflict do nothing; -- South Korea
insert into species_countries (species_id, country_code) values ('annulated-sea-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('annulated-sea-snake', 'tw') on conflict do nothing; -- Taiwan
insert into species_countries (species_id, country_code) values ('annulated-sea-snake', 'ae') on conflict do nothing; -- United Arab Emirates
insert into species_countries (species_id, country_code) values ('annulated-sea-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('spine-bellied-sea-snake', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('spine-bellied-sea-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('spine-bellied-sea-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('spine-bellied-sea-snake', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('spine-bellied-sea-snake', 'om') on conflict do nothing; -- Oman
insert into species_countries (species_id, country_code) values ('spine-bellied-sea-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('spine-bellied-sea-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('spine-bellied-sea-snake', 'ae') on conflict do nothing; -- United Arab Emirates
insert into species_countries (species_id, country_code) values ('spine-bellied-sea-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('black-headed-sea-snake', 'au') on conflict do nothing; -- Australia
insert into species_countries (species_id, country_code) values ('black-headed-sea-snake', 'pg') on conflict do nothing; -- Papua New Guinea
insert into species_countries (species_id, country_code) values ('persian-gulf-sea-snake', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('persian-gulf-sea-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('persian-gulf-sea-snake', 'my') on conflict do nothing; -- Malaysia
insert into species_countries (species_id, country_code) values ('persian-gulf-sea-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('persian-gulf-sea-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('persian-gulf-sea-snake', 'th') on conflict do nothing; -- Thailand
insert into species_countries (species_id, country_code) values ('persian-gulf-sea-snake', 'ae') on conflict do nothing; -- United Arab Emirates
insert into species_countries (species_id, country_code) values ('stokess-sea-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('stokess-sea-snake', 'sg') on conflict do nothing; -- Singapore
insert into species_countries (species_id, country_code) values ('stokess-sea-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('blue-lipped-sea-krait', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('blue-lipped-sea-krait', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('blue-lipped-sea-krait', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('blue-lipped-sea-krait', 'nc') on conflict do nothing; -- New Caledonia
insert into species_countries (species_id, country_code) values ('blue-lipped-sea-krait', 'kr') on conflict do nothing; -- South Korea
insert into species_countries (species_id, country_code) values ('blue-lipped-sea-krait', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('blue-lipped-sea-krait', 'tw') on conflict do nothing; -- Taiwan
insert into species_countries (species_id, country_code) values ('banded-sea-krait', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('banded-sea-krait', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('banded-sea-krait', 'sg') on conflict do nothing; -- Singapore
insert into species_countries (species_id, country_code) values ('banded-sea-krait', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('banded-sea-krait', 'tw') on conflict do nothing; -- Taiwan
insert into species_countries (species_id, country_code) values ('banded-sea-krait', 'tl') on conflict do nothing; -- Timor-Leste
insert into species_countries (species_id, country_code) values ('banded-sea-krait', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('turtle-headed-sea-snake', 'nc') on conflict do nothing; -- New Caledonia
insert into species_countries (species_id, country_code) values ('turtle-headed-sea-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('nose-horned-viper', 'ge') on conflict do nothing; -- Georgia
insert into species_countries (species_id, country_code) values ('latastes-viper', 'dz') on conflict do nothing; -- Algeria
insert into species_countries (species_id, country_code) values ('latastes-viper', 'ma') on conflict do nothing; -- Morocco
insert into species_countries (species_id, country_code) values ('latastes-viper', 'pt') on conflict do nothing; -- Portugal
insert into species_countries (species_id, country_code) values ('latastes-viper', 'es') on conflict do nothing; -- Spain
insert into species_countries (species_id, country_code) values ('latastes-viper', 'tn') on conflict do nothing; -- Tunisia
insert into species_countries (species_id, country_code) values ('steppe-viper', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('steppe-viper', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('levantine-viper', 'am') on conflict do nothing; -- Armenia
insert into species_countries (species_id, country_code) values ('levantine-viper', 'ge') on conflict do nothing; -- Georgia
insert into species_countries (species_id, country_code) values ('levantine-viper', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('levantine-viper', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('levantine-viper', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('levantine-viper', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('levantine-viper', 'tr') on conflict do nothing; -- Turkey
insert into species_countries (species_id, country_code) values ('palestine-viper', 'jo') on conflict do nothing; -- Jordan
insert into species_countries (species_id, country_code) values ('eastern-russells-viper', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('eastern-russells-viper', 'tw') on conflict do nothing; -- Taiwan
insert into species_countries (species_id, country_code) values ('egyptian-saw-scaled-viper', 'dz') on conflict do nothing; -- Algeria
insert into species_countries (species_id, country_code) values ('egyptian-saw-scaled-viper', 'eg') on conflict do nothing; -- Egypt
insert into species_countries (species_id, country_code) values ('egyptian-saw-scaled-viper', 'et') on conflict do nothing; -- Ethiopia
insert into species_countries (species_id, country_code) values ('egyptian-saw-scaled-viper', 'ke') on conflict do nothing; -- Kenya
insert into species_countries (species_id, country_code) values ('egyptian-saw-scaled-viper', 'ly') on conflict do nothing; -- Libya
insert into species_countries (species_id, country_code) values ('egyptian-saw-scaled-viper', 'tn') on conflict do nothing; -- Tunisia
insert into species_countries (species_id, country_code) values ('egyptian-saw-scaled-viper', 'ug') on conflict do nothing; -- Uganda
insert into species_countries (species_id, country_code) values ('white-bellied-saw-scaled-viper', 'ma') on conflict do nothing; -- Morocco
insert into species_countries (species_id, country_code) values ('painted-saw-scaled-viper', 'eg') on conflict do nothing; -- Egypt
insert into species_countries (species_id, country_code) values ('painted-saw-scaled-viper', 'ps') on conflict do nothing; -- Palestine
insert into species_countries (species_id, country_code) values ('rhinoceros-viper', 'ao') on conflict do nothing; -- Angola
insert into species_countries (species_id, country_code) values ('rhinoceros-viper', 'ke') on conflict do nothing; -- Kenya
insert into species_countries (species_id, country_code) values ('rhinoceros-viper', 'tz') on conflict do nothing; -- Tanzania
insert into species_countries (species_id, country_code) values ('rhinoceros-viper', 'ug') on conflict do nothing; -- Uganda
insert into species_countries (species_id, country_code) values ('rhinoceros-viper', 'zm') on conflict do nothing; -- Zambia
insert into species_countries (species_id, country_code) values ('peringueys-adder', 'ao') on conflict do nothing; -- Angola
insert into species_countries (species_id, country_code) values ('green-bush-viper', 'gh') on conflict do nothing; -- Ghana
insert into species_countries (species_id, country_code) values ('green-bush-viper', 'ke') on conflict do nothing; -- Kenya
insert into species_countries (species_id, country_code) values ('green-bush-viper', 'ng') on conflict do nothing; -- Nigeria
insert into species_countries (species_id, country_code) values ('green-bush-viper', 'ug') on conflict do nothing; -- Uganda
insert into species_countries (species_id, country_code) values ('hairy-bush-viper', 'ke') on conflict do nothing; -- Kenya
insert into species_countries (species_id, country_code) values ('hairy-bush-viper', 'tz') on conflict do nothing; -- Tanzania
insert into species_countries (species_id, country_code) values ('hairy-bush-viper', 'ug') on conflict do nothing; -- Uganda
insert into species_countries (species_id, country_code) values ('great-lakes-bush-viper', 'tz') on conflict do nothing; -- Tanzania
insert into species_countries (species_id, country_code) values ('great-lakes-bush-viper', 'ug') on conflict do nothing; -- Uganda
insert into species_countries (species_id, country_code) values ('brazilian-lancehead', 'ar') on conflict do nothing; -- Argentina
insert into species_countries (species_id, country_code) values ('brazilian-lancehead', 'bo') on conflict do nothing; -- Bolivia
insert into species_countries (species_id, country_code) values ('brazilian-lancehead', 'py') on conflict do nothing; -- Paraguay
insert into species_countries (species_id, country_code) values ('two-striped-forest-pit-viper', 'gy') on conflict do nothing; -- Guyana
insert into species_countries (species_id, country_code) values ('two-striped-forest-pit-viper', 'sr') on conflict do nothing; -- Suriname
insert into species_countries (species_id, country_code) values ('speckled-forest-pit-viper', 'gf') on conflict do nothing; -- French Guiana
insert into species_countries (species_id, country_code) values ('speckled-forest-pit-viper', 'gy') on conflict do nothing; -- Guyana
insert into species_countries (species_id, country_code) values ('eyelash-viper', 'co') on conflict do nothing; -- Colombia
insert into species_countries (species_id, country_code) values ('sidewinder', 'mx') on conflict do nothing; -- Mexico
insert into species_countries (species_id, country_code) values ('twin-spotted-rattlesnake', 'us') on conflict do nothing; -- United States
insert into species_countries (species_id, country_code) values ('ridge-nosed-rattlesnake', 'us') on conflict do nothing; -- United States
insert into species_countries (species_id, country_code) values ('tiger-rattlesnake', 'us') on conflict do nothing; -- United States
insert into species_countries (species_id, country_code) values ('western-massasauga', 'mx') on conflict do nothing; -- Mexico
insert into species_countries (species_id, country_code) values ('chinese-green-tree-viper', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('chinese-green-tree-viper', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('chinese-green-tree-viper', 'tw') on conflict do nothing; -- Taiwan
insert into species_countries (species_id, country_code) values ('popes-pit-viper', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('popes-pit-viper', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('popes-pit-viper', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('popes-pit-viper', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('popes-pit-viper', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('red-tailed-pit-viper', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('red-tailed-pit-viper', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('red-tailed-pit-viper', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('red-tailed-pit-viper', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('white-lipped-island-pit-viper', 'tl') on conflict do nothing; -- Timor-Leste
insert into species_countries (species_id, country_code) values ('mountain-pit-viper', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('mountain-pit-viper', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('mountain-pit-viper', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('mountain-pit-viper', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('brown-spotted-pit-viper', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('brown-spotted-pit-viper', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('brown-spotted-pit-viper', 'jp') on conflict do nothing; -- Japan
insert into species_countries (species_id, country_code) values ('brown-spotted-pit-viper', 'tw') on conflict do nothing; -- Taiwan
insert into species_countries (species_id, country_code) values ('jerdons-pit-viper', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('jerdons-pit-viper', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('jerdons-pit-viper', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('jerdons-pit-viper', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('jerdons-pit-viper', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('japanese-mamushi', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('short-tailed-mamushi', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('central-asian-pit-viper', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('central-asian-pit-viper', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('central-asian-pit-viper', 'kr') on conflict do nothing; -- South Korea
insert into species_countries (species_id, country_code) values ('halys-pit-viper', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('halys-pit-viper', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('halys-pit-viper', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('hundred-pace-viper', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('hundred-pace-viper', 'tw') on conflict do nothing; -- Taiwan
insert into species_countries (species_id, country_code) values ('west-african-night-adder', 'ao') on conflict do nothing; -- Angola
insert into species_countries (species_id, country_code) values ('west-african-night-adder', 'cd') on conflict do nothing; -- DR Congo
insert into species_countries (species_id, country_code) values ('west-african-night-adder', 'et') on conflict do nothing; -- Ethiopia
insert into species_countries (species_id, country_code) values ('west-african-night-adder', 'ug') on conflict do nothing; -- Uganda
insert into species_countries (species_id, country_code) values ('persian-horned-viper', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('persian-horned-viper', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('persian-horned-viper', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('arabian-horned-viper', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('arabian-horned-viper', 'il') on conflict do nothing; -- Israel
insert into species_countries (species_id, country_code) values ('arabian-horned-viper', 'jo') on conflict do nothing; -- Jordan
insert into species_countries (species_id, country_code) values ('green-vine-snake', 'bz') on conflict do nothing; -- Belize
insert into species_countries (species_id, country_code) values ('green-vine-snake', 'cr') on conflict do nothing; -- Costa Rica
insert into species_countries (species_id, country_code) values ('green-vine-snake', 'gt') on conflict do nothing; -- Guatemala
insert into species_countries (species_id, country_code) values ('green-vine-snake', 'hn') on conflict do nothing; -- Honduras
insert into species_countries (species_id, country_code) values ('green-vine-snake', 'mx') on conflict do nothing; -- Mexico
insert into species_countries (species_id, country_code) values ('green-vine-snake', 'ni') on conflict do nothing; -- Nicaragua
insert into species_countries (species_id, country_code) values ('green-vine-snake', 'pa') on conflict do nothing; -- Panama
insert into species_countries (species_id, country_code) values ('long-nosed-vine-snake', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('long-nosed-vine-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('oriental-whip-snake', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('oriental-whip-snake', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('oriental-whip-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('common-vine-snake', 'mz') on conflict do nothing; -- Mozambique
insert into species_countries (species_id, country_code) values ('common-vine-snake', 'za') on conflict do nothing; -- South Africa
insert into species_countries (species_id, country_code) values ('bird-snake', 'ao') on conflict do nothing; -- Angola
insert into species_countries (species_id, country_code) values ('bird-snake', 'ke') on conflict do nothing; -- Kenya
insert into species_countries (species_id, country_code) values ('bird-snake', 'tz') on conflict do nothing; -- Tanzania
insert into species_countries (species_id, country_code) values ('bird-snake', 'ug') on conflict do nothing; -- Uganda
insert into species_countries (species_id, country_code) values ('bird-snake', 'zm') on conflict do nothing; -- Zambia
insert into species_countries (species_id, country_code) values ('common-cat-snake', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('common-cat-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('common-cat-snake', 'tj') on conflict do nothing; -- Tajikistan
insert into species_countries (species_id, country_code) values ('common-cat-snake', 'tm') on conflict do nothing; -- Turkmenistan
insert into species_countries (species_id, country_code) values ('common-cat-snake', 'uz') on conflict do nothing; -- Uzbekistan
insert into species_countries (species_id, country_code) values ('tawny-cat-snake', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('tawny-cat-snake', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('tawny-cat-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('tawny-cat-snake', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('golden-flying-snake', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('golden-flying-snake', 'bt') on conflict do nothing; -- Bhutan
insert into species_countries (species_id, country_code) values ('golden-flying-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('golden-flying-snake', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('golden-flying-snake', 'np') on conflict do nothing; -- Nepal
insert into species_countries (species_id, country_code) values ('golden-flying-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('garter-snake', 'bs') on conflict do nothing; -- Bahamas
insert into species_countries (species_id, country_code) values ('checkered-garter-snake', 'bz') on conflict do nothing; -- Belize
insert into species_countries (species_id, country_code) values ('checkered-garter-snake', 'cr') on conflict do nothing; -- Costa Rica
insert into species_countries (species_id, country_code) values ('checkered-garter-snake', 'gt') on conflict do nothing; -- Guatemala
insert into species_countries (species_id, country_code) values ('checkered-garter-snake', 'hn') on conflict do nothing; -- Honduras
insert into species_countries (species_id, country_code) values ('checkered-garter-snake', 'ni') on conflict do nothing; -- Nicaragua
insert into species_countries (species_id, country_code) values ('eastern-hognose-snake', 'ca') on conflict do nothing; -- Canada
insert into species_countries (species_id, country_code) values ('aesculapian-snake', 'ge') on conflict do nothing; -- Georgia
insert into species_countries (species_id, country_code) values ('aesculapian-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('aesculapian-snake', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('aesculapian-snake', 'tr') on conflict do nothing; -- Turkey
insert into species_countries (species_id, country_code) values ('leopard-snake', 'tr') on conflict do nothing; -- Turkey
insert into species_countries (species_id, country_code) values ('grass-snake', 'am') on conflict do nothing; -- Armenia
insert into species_countries (species_id, country_code) values ('grass-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('grass-snake', 'ge') on conflict do nothing; -- Georgia
insert into species_countries (species_id, country_code) values ('grass-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('grass-snake', 'kz') on conflict do nothing; -- Kazakhstan
insert into species_countries (species_id, country_code) values ('grass-snake', 'kg') on conflict do nothing; -- Kyrgyzstan
insert into species_countries (species_id, country_code) values ('grass-snake', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('grass-snake', 'tm') on conflict do nothing; -- Turkmenistan
insert into species_countries (species_id, country_code) values ('dice-snake', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('dice-snake', 'am') on conflict do nothing; -- Armenia
insert into species_countries (species_id, country_code) values ('dice-snake', 'eg') on conflict do nothing; -- Egypt
insert into species_countries (species_id, country_code) values ('dice-snake', 'ge') on conflict do nothing; -- Georgia
insert into species_countries (species_id, country_code) values ('dice-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('dice-snake', 'il') on conflict do nothing; -- Israel
insert into species_countries (species_id, country_code) values ('dice-snake', 'jo') on conflict do nothing; -- Jordan
insert into species_countries (species_id, country_code) values ('dice-snake', 'kz') on conflict do nothing; -- Kazakhstan
insert into species_countries (species_id, country_code) values ('dice-snake', 'kg') on conflict do nothing; -- Kyrgyzstan
insert into species_countries (species_id, country_code) values ('dice-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('dice-snake', 'ps') on conflict do nothing; -- Palestine
insert into species_countries (species_id, country_code) values ('dice-snake', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('dice-snake', 'tj') on conflict do nothing; -- Tajikistan
insert into species_countries (species_id, country_code) values ('dice-snake', 'tr') on conflict do nothing; -- Turkey
insert into species_countries (species_id, country_code) values ('dice-snake', 'tm') on conflict do nothing; -- Turkmenistan
insert into species_countries (species_id, country_code) values ('dice-snake', 'uz') on conflict do nothing; -- Uzbekistan
insert into species_countries (species_id, country_code) values ('viperine-water-snake', 'dz') on conflict do nothing; -- Algeria
insert into species_countries (species_id, country_code) values ('viperine-water-snake', 'ly') on conflict do nothing; -- Libya
insert into species_countries (species_id, country_code) values ('viperine-water-snake', 'ma') on conflict do nothing; -- Morocco
insert into species_countries (species_id, country_code) values ('viperine-water-snake', 'tn') on conflict do nothing; -- Tunisia
insert into species_countries (species_id, country_code) values ('red-banded-snake', 'la') on conflict do nothing; -- Laos
insert into species_countries (species_id, country_code) values ('red-banded-snake', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('red-banded-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('house-wolf-snake', 'au') on conflict do nothing; -- Australia
insert into species_countries (species_id, country_code) values ('house-wolf-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('house-wolf-snake', 'tl') on conflict do nothing; -- Timor-Leste
insert into species_countries (species_id, country_code) values ('malayan-wolf-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('malayan-wolf-snake', 'tl') on conflict do nothing; -- Timor-Leste
insert into species_countries (species_id, country_code) values ('indian-wolf-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('indian-wolf-snake', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('russells-kukri-snake', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('banded-kukri-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('sunbeam-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('sunbeam-snake', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('little-file-snake', 'kh') on conflict do nothing; -- Cambodia
insert into species_countries (species_id, country_code) values ('little-file-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('little-file-snake', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('little-file-snake', 'sg') on conflict do nothing; -- Singapore
insert into species_countries (species_id, country_code) values ('little-file-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('little-file-snake', 'tl') on conflict do nothing; -- Timor-Leste
insert into species_countries (species_id, country_code) values ('little-file-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('dog-faced-water-snake', 'bd') on conflict do nothing; -- Bangladesh
insert into species_countries (species_id, country_code) values ('dog-faced-water-snake', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('dog-faced-water-snake', 'tl') on conflict do nothing; -- Timor-Leste
insert into species_countries (species_id, country_code) values ('schokari-sand-snake', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('schokari-sand-snake', 'et') on conflict do nothing; -- Ethiopia
insert into species_countries (species_id, country_code) values ('schokari-sand-snake', 'in') on conflict do nothing; -- India
insert into species_countries (species_id, country_code) values ('schokari-sand-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('schokari-sand-snake', 'ng') on conflict do nothing; -- Nigeria
insert into species_countries (species_id, country_code) values ('schokari-sand-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('schokari-sand-snake', 'ps') on conflict do nothing; -- Palestine
insert into species_countries (species_id, country_code) values ('schokari-sand-snake', 'tm') on conflict do nothing; -- Turkmenistan
insert into species_countries (species_id, country_code) values ('fork-marked-sand-snake', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('egg-eating-snake', 'ke') on conflict do nothing; -- Kenya
insert into species_countries (species_id, country_code) values ('egg-eating-snake', 'tz') on conflict do nothing; -- Tanzania
insert into species_countries (species_id, country_code) values ('montane-egg-eating-snake', 'cd') on conflict do nothing; -- DR Congo
insert into species_countries (species_id, country_code) values ('common-slug-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('white-spotted-slug-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('brahminy-worm-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('brahminy-worm-snake', 'la') on conflict do nothing; -- Laos
insert into species_countries (species_id, country_code) values ('brahminy-worm-snake', 'my') on conflict do nothing; -- Malaysia
insert into species_countries (species_id, country_code) values ('brahminy-worm-snake', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('brahminy-worm-snake', 'th') on conflict do nothing; -- Thailand
insert into species_countries (species_id, country_code) values ('common-blind-snake', 'af') on conflict do nothing; -- Afghanistan
insert into species_countries (species_id, country_code) values ('common-blind-snake', 'am') on conflict do nothing; -- Armenia
insert into species_countries (species_id, country_code) values ('common-blind-snake', 'eg') on conflict do nothing; -- Egypt
insert into species_countries (species_id, country_code) values ('common-blind-snake', 'ge') on conflict do nothing; -- Georgia
insert into species_countries (species_id, country_code) values ('common-blind-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('common-blind-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('common-blind-snake', 'ru') on conflict do nothing; -- Russia
insert into species_countries (species_id, country_code) values ('common-blind-snake', 'tj') on conflict do nothing; -- Tajikistan
insert into species_countries (species_id, country_code) values ('common-blind-snake', 'tr') on conflict do nothing; -- Turkey
insert into species_countries (species_id, country_code) values ('common-blind-snake', 'tm') on conflict do nothing; -- Turkmenistan
insert into species_countries (species_id, country_code) values ('common-blind-snake', 'uz') on conflict do nothing; -- Uzbekistan
insert into species_countries (species_id, country_code) values ('texas-blind-snake', 'us') on conflict do nothing; -- United States
insert into species_countries (species_id, country_code) values ('western-threadsnake', 'mx') on conflict do nothing; -- Mexico
insert into species_countries (species_id, country_code) values ('south-american-pipe-snake', 'gf') on conflict do nothing; -- French Guiana
insert into species_countries (species_id, country_code) values ('south-american-pipe-snake', 'gy') on conflict do nothing; -- Guyana
insert into species_countries (species_id, country_code) values ('amethystine-python', 'ph') on conflict do nothing; -- Philippines
insert into species_countries (species_id, country_code) values ('amazon-tree-boa', 'gf') on conflict do nothing; -- French Guiana
insert into species_countries (species_id, country_code) values ('amazon-tree-boa', 'gy') on conflict do nothing; -- Guyana
insert into species_countries (species_id, country_code) values ('amazon-tree-boa', 'sr') on conflict do nothing; -- Suriname
insert into species_countries (species_id, country_code) values ('central-american-tree-boa', 'cr') on conflict do nothing; -- Costa Rica
insert into species_countries (species_id, country_code) values ('central-american-tree-boa', 'pa') on conflict do nothing; -- Panama
insert into species_countries (species_id, country_code) values ('kenyan-sand-boa', 'eg') on conflict do nothing; -- Egypt
insert into species_countries (species_id, country_code) values ('kenyan-sand-boa', 'ye') on conflict do nothing; -- Yemen
insert into species_countries (species_id, country_code) values ('dark-spotted-anaconda', 'gf') on conflict do nothing; -- French Guiana
insert into species_countries (species_id, country_code) values ('dwarf-sand-boa', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('macklots-python', 'tl') on conflict do nothing; -- Timor-Leste
insert into species_countries (species_id, country_code) values ('dubois-sea-snake', 'nc') on conflict do nothing; -- New Caledonia
insert into species_countries (species_id, country_code) values ('hardwicks-sea-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('hardwicks-sea-snake', 'ir') on conflict do nothing; -- Iran
insert into species_countries (species_id, country_code) values ('hardwicks-sea-snake', 'mm') on conflict do nothing; -- Myanmar
insert into species_countries (species_id, country_code) values ('hardwicks-sea-snake', 'pk') on conflict do nothing; -- Pakistan
insert into species_countries (species_id, country_code) values ('hardwicks-sea-snake', 'sg') on conflict do nothing; -- Singapore
insert into species_countries (species_id, country_code) values ('hardwicks-sea-snake', 'lk') on conflict do nothing; -- Sri Lanka
insert into species_countries (species_id, country_code) values ('hardwicks-sea-snake', 'tw') on conflict do nothing; -- Taiwan
insert into species_countries (species_id, country_code) values ('hardwicks-sea-snake', 'ae') on conflict do nothing; -- United Arab Emirates
insert into species_countries (species_id, country_code) values ('hardwicks-sea-snake', 'vn') on conflict do nothing; -- Vietnam
insert into species_countries (species_id, country_code) values ('horned-sea-snake', 'cn') on conflict do nothing; -- China
insert into species_countries (species_id, country_code) values ('horned-sea-snake', 'nc') on conflict do nothing; -- New Caledonia
insert into species_countries (species_id, country_code) values ('horned-sea-snake', 'vn') on conflict do nothing; -- Vietnam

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

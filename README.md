# PrintFit 3D — v0.7

[Live demo](https://verdentemre.github.io/printfit-3d/)

A lightweight, browser-native assembly inspector for 3D printing. It works locally:
no account, API key, external library, paid rendering service, or file upload is
required. Choose **English** or **Türkçe** in the workbench. The entire interface,
including measurements, collision findings, messages, and sample part names,
switches language.

## Getting started

- Open the published static page, or serve this directory from any standard
  static HTTP server and visit `index.html`. For local use: `python3 -m http.server 8000`.
- Load the original picture-frame example. Try **Nominal fit**, **Zero clearance**,
  and **Thick back plate** to see separate, boundary-contact and overlap results.
- Import a multi-part 3MF or several STL/3MF files. All coordinates remain in their
  original build positions. Separate STLs must have been exported in one common
  coordinate system; Use the assembly editor to translate or rotate logical parts together, or preview a bounding-box face/center alignment to an explicit fixed reference. Apply or cancel before export. Saved assembly positions, if present, are optional and may still be separate; the editor does not infer mechanical joints.
- Rotate, zoom, select front/rear/side orientations, isolate parts, explode the model
  and animate the parts returning to their assembled coordinates.
- Review the **Inter-part collision** panel. Click **Inspect pair** to isolate the
  two parts, highlighting detected overlapping pairs. Modify dimensions, clearance
  or import scale to repeat screening automatically.
- Enter your printer's custom X/Y/Z envelope (optional Kobra X preset, not a requirement). Nozzle diameter (0.4 mm), layer height (0.20 mm), filament diameter (1.75 mm) and material are separate, informational settings, not a slicer profile. Only geometry and envelope determine size fit. Review dimensions, component count,
  invalid triangles, edge incidence, winding consistency, and nominal mesh volume.
- Export the committed assembly or a selected logical part as 3MF. Material submeshes move/export together. The demo photo
  insert is visual only and excluded from exports. Arrange printable parts in a
  slicer; assembled coordinates are not a simultaneous print layout.

Use a recent Chromium-based browser for compressed 3MF import (the browser's
`DecompressionStream('deflate-raw')` API).

## What automatic collision screening means

PrintFit tests actual triangle positions at the original, assembled coordinates,
not the exploded view:

1. Axis-aligned bounding boxes (AABB) eliminate plainly separated parts.
2. A triangle bounding-volume hierarchy (BVH) narrows inter-part face pairs.
3. Separating axes and triangle-plane interval tests find boundary contact and
   transverse surface crossings.
4. Consistent closed solids are checked for containment with multiple ray directions.
   For boundary cases, bounded interior probes look for a common point inside
   both closed meshes.

| Finding | Interpretation |
|---|---|
| **Volumetric overlap** | Transverse surface crossing, component containment, or a common interior witness was found on nominally closed meshes. Inspect the pair. |
| **Boundary contact** | Contact was detected without a volumetric witness. For coplanar features or very thin overlap, this is not proof of zero penetration. |
| **Separated parts** | The AABBs are separate, or tested surfaces and component containment evidence indicate separation. This does not report a measured minimum gap or verify functional fit. |
| **Uncertain / incomplete** | Mesh topology, numerical ambiguity, missing data, or bounded computation prevents a volume classification. Do not treat this as a pass. |

Numeric tolerance is at least 0.00001 mm, scaled for very large extents. This is
a floating-point computation threshold, **not** a printer manufacturing tolerance.
The standard background worker screens up to 32 parts, 75,000 total triangles and
40,000 triangles per part, with a bounded operation/time budget. The no-worker
fallback uses smaller bounds. Files can be displayed/imported at up to the separate
200,000 triangle import limit; larger collision workloads return an explicit limit
rather than a clean result. No advanced slicer metadata is retained on export. Orthographic per-pixel depth rendering preserves dense details instead of depth-sorting triangles; a small display-only tie tolerance handles nearly coplanar material features.

These are practical geometric checks, not an exact CAD Boolean or physical
simulation. Mesh checks do not certify self-intersection, manifold vertex links,
consistent solid topology for all nested shells, print safety, material strength,
thermal effects, nozzle motion, supports, or fit under real manufacturing tolerances.
Surface contacts and tiny coplanar overlaps can require a dedicated CAD solver.
No measured clearance is claimed for arbitrary imported assemblies. Only the
original parametric frame has explicit nominal side and axial-clearance dimensions.
The sample back plate has no retaining latch. Physical prototypes, slicer checks,
and fit coupons remain essential.

## Development tests

Run from the repository root:

```sh
node tests/geometry.test.cjs
python3 tests/verify_3mf.py
node tests/collision.test.cjs
node tests/assembly.test.cjs
node tests/raster.test.cjs
node tests/create-fixtures.cjs
```

Original generic cube fixtures are generated under `tests/fixtures/`. Import the
separate, touching, and overlap 3MF examples or the corresponding pairs of STL
files. Tests cover dimension changes, nominal clearance, mesh winding, ZIP CRC and
3MF structure, ASCII STL, separated meshes with intersecting AABBs, point/edge/face
contact, rotated contact, shallow aligned overlap, coincident solids, full
containment, transverse crossings, invalid/open geometry, and screening limits.

## Türkçe

PrintFit 3D, tarayıcıda çalışan bağımsız bir 3B montaj kontrol aracıdır. Dosyalar
dışarı yüklenmez. **Language / Dil** menüsünden Türkçe seçilebilir; ölçüler,
çakışma sonuçları, parça adları ve durum mesajları da çevrilir.

### Kullanım

1. Örnek çerçeveyi aç. **Nominal uyum**, **Sıfır boşluk** ve **Kalın kapak**
   seçenekleriyle ayrık, temas ve hacim çakışması durumlarını incele.
2. Çok parçalı 3MF veya aynı koordinat sistemindeki birden fazla STL/3MF dosyasını aç.
   Dosyadaki gerçek konumlar korunur; otomatik bağlantı eşleme yapılmaz.
3. Modeli döndür, yakınlaştır, parçayı ayrı göster ve montaj animasyonunu oynat.
4. **Parçalar arası çakışma** bölümünde sonuçları gör. **Çifti göster** ilgili iki
   parçayı izole eder; çakışma saptanan çiftleri renklendirir. Ölçü ve ölçek
   değiştiğinde tarama otomatik yenilenir.
5. Yazıcı X/Y/Z hacmini gir, mesh/ölçü kontrolünü incele ve 3MF indir.
   Montaj dosyasının konumları aynı tabla baskı yerleşimi değildir.

### Sonuçların anlamı

- **Hacim çakışması:** iki kapalı mesh arasında çapraz yüzey kesişmesi, içerme
  veya ortak iç nokta kanıtı bulundu.
- **Yüzey teması:** sınır teması saptandı ancak hacim çakışmasına dair kanıt yok;
  çok küçük ve eşdüzlemli çakışmalar tamamen dışlanamaz.
- **Ayrık parçalar:** incelenen yüzeyler ve içerme kontrollerinde ayrıklık
  saptandı; minimum boşluk ölçümü veya mekanik uyum onayı değildir.
- **Belirsiz / eksik:** açık/tutarsız mesh, sayısal belirsizlik veya işleme sınırı
  nedeniyle hacim sonucu doğrulanamadı; başarılı kontrol olarak değerlendirme.

Analiz, AABB + üçgen BVH, üçgen kesişim, içerme ve iç nokta testlerinden yararlanır.
Standart tarama sınırı 32 parça, toplam 75.000 ve parça başı 40.000 üçgendir.
200.000 üçgene kadar içe alınabilen dosyaların taraması daha erken sınır aşımına
uğrayabilir. Yakın sayısal temas için kullanılan hesap toleransı en az 0,00001 mm'dir;
bu bir üretim toleransı değildir. Açık, kendiyle kesişen, bozuk veya çok küçük
hacimlerde sayısal tarama fiziksel sonucu garanti etmez. Keyfî ürünlerde gerçek
geçme aralığını veya baskı güvenliğini ölçmez. Örnek çerçevedeki nominal açıkları
kendi geometrisinden hesaplar. Slicer, fiziksel numune ve tolerans kuponu ayrı gerekir.

Testler için yukarıdaki komutları kullan.

## License

MIT — see [LICENSE](LICENSE). The included demonstration and generated cube
fixtures are original generic examples, not external or customer product files.

## Experimental Smart Assembly

Select an imported moving logical part and a fixed reference, then **Find connector suggestions**. The local scanner tests cylindrical pins, through holes, flat-bottom blind bores, and rectangular or circular recesses with compatible planar seat faces. It enumerates 24 proper 90-degree axis orientations and translation candidates. A pin fits only if its nominal radius gap is 0–0.75 mm and its length fits the hole. A seat face is aligned to the recess floor; it may protrude above a shallow recess. Rectangular fits use nominal width and height. Repeated matching translations rank higher; rotational symmetry and identical pockets can yield several equally plausible candidates. Scores are heuristic ranks, not probabilities. The interface flags candidates with substantial overlapping bounding-box volume with other groups; this is not an exact collision test. Preview and inspect actual collision findings, then explicitly Apply or Cancel. Next part moves the editor to the next logical part.

Unsupported: arbitrary angles, threads, complex interlocking surfaces, curved or angled recess bottoms, semantic distinctions between equally sized plates, and clearances validated under manufacturing tolerances. The algorithm may miss actual fits or propose false matches. No model upload, AI account or network service. Use manual controls for unsupported geometry. The selected group scan is bounded by 40,000 triangles/32 material meshes and 200 features per side. The collision screen remains independent; an uncertain result or shape match is not physical approval.

Run `node tests/smart.test.cjs` for original synthetic regression tests.

## Selecting and naming imported parts

Click or tap a visible part in the 3D viewport to choose the moving logical part. Use **Pick reference part** to choose the fixed part instead. Drag gestures rotate the model, not select parts. The blue moving-part outline and gold reference outline use the same pixel depth buffer as the viewer, so hidden triangles are not pickable. The names, dimensions and preview are also visible in the editor. The part list and native dropdowns provide a keyboard-accessible alternative; search by display or original name.

Unnamed and generic slicer labels get neutral Part 01, Part 02 numbering; the original name is retained in the session. Set an optional alias or restore the default. An alias only changes local session names and logical 3MF object names, never mesh geometry or material assignments. Original imported file is untouched. A new import resets aliases.

For many parts, the global collision limits remain unchanged. **Check selected pair** runs the same bounded collision engine on just the moving and reference groups, clearly reporting that scope. It does not imply other parts were checked.

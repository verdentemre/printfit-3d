(function(root){
'use strict';
const EN={
'Ürün tasarımı & montaj kontrolü':'Product design & assembly inspection',
'Parçaları incele':'Inspect parts','MODEL KAYNAĞI':'MODEL SOURCE','Montajlı ürün':'Assembly model','Örnek fotoğraf çerçevesi':'Sample picture frame',
'Özgün ayarlanabilir örnek · ön gövde, çıkarılabilir arka kapak ve fotoğraf temsili.':'Original parametric demo · front frame, removable back plate and visual photo insert.',
'Örnek modeli yükle':'Load demo model','STL / 3MF dosyalarını aç':'Open STL / 3MF files','STL veya 3MF dosyalarını aç':'Open STL or 3MF files',
'Dosyan burada, tarayıcıda işlenir. Yüklenmez.':'Files are processed locally in your browser. Nothing is uploaded.',
'Ölçüler (mm)':'Dimensions (mm)','Nominal uyum':'Nominal fit','Sıfır boşluk':'Zero clearance','Kalın kapak':'Thick back plate',
'Genişlik':'Width','Yükseklik':'Height','Kenar kalınlığı':'Border width','Toplam derinlik':'Overall depth','Kapak kalınlığı':'Back plate thickness','Yan boşluk / kenar':'Side clearance / edge','Ön dudak':'Front lip','Fotoğraf kalınlığı':'Photo thickness','Genel ölçek (%)':'Uniform scale (%)',
'İçe aktarılan mesh yalnızca oransal olarak büyütülür/küçültülür. Bağlantı toleransı otomatik yeniden tasarlanmaz.':'Imported meshes can be scaled uniformly. Connection tolerances are not redesigned.',
'Ölçü değişiklikleri görünümü ve indirilen geometrinin gerçek koordinatlarını değiştirir.':'Dimension changes modify both the viewport and exported mesh coordinates.',
'Ölçüleri sıfırla':'Reset dimensions','Yazıcı hacmi (mm)':'Printer volume (mm)','Boyut sınırı yalnızca model zarfı için geçerlidir; tabla yerleşimi veya hareket güvenliğini kanıtlamaz.':'Envelope checks do not validate build-plate arrangements or machine motion.',
'Parçalar':'Parts','Fotoğraf yalnız görselleştirme içindir; 3MF çıktısına girmez.':'The photo is a visual reference and is excluded from 3MF exports.',
'3D görünüm':'3D view','Gövde':'Frame','Ön gövde':'Front frame','Arka kapak':'Back plate','Fotoğraf':'Photo','Fotoğraf (temsili, basılmaz)':'Photo (visual only, not printed)',
'Ön':'Front','Arka':'Rear','Yan':'Side','Yakınlaştır':'Zoom in','Uzaklaştır':'Zoom out','Sürükleyerek döndürülen 3D çerçeve modeli':'Draggable 3D assembly model',
'Sürükle: döndür · Tekerlek: yakınlaştır · Görünüm düğmeleri: ön/arka/yan':'Drag to orbit · Wheel to zoom · Front/rear/side views',
'Montajı aç':'Explode assembly','Kapalı · %0':'Assembled · 0%','Kapalı':'Assembled','Ayrık':'Exploded','Açık':'Partial','Parçaları ayır':'Explode parts','Birleştir':'Assemble','Montaj animasyonu':'Assembly animation','Tüm parçaları göster':'Show all parts',
'Arka kapağı ve fotoğrafı geriye doğru ayır, ardından yuvaya oturt. Bu inceleme montaj sırasını gösterir; fiziksel takılma testi değildir.':'Move the back plate and photo away, then return them to the recess. This illustrates assembly order, not physical installation.',
'Üretim öncesi kontrol':'Pre-print checks','Parçalar arası çakışma':'Inter-part collision','Çakışma kontrolü bekliyor':'Waiting for collision check','Tekrar denetle':'Recheck',
'Kontrol, parçaların birleşik orijinal koordinatlarındaki gerçek üçgen ağını kullanır. Ayrılmış görünüm ve fotoğraf temsili hesaba katılmaz. Temas, geçmenin fiziksel olarak güvenli olduğunu kanıtlamaz.':'The screen tests triangles at their assembled coordinates. The exploded view and visual photo are excluded. Boundary contact is not proof of a safe mechanical fit.',
'BOYUT VE UYUMLULUK':'DIMENSIONS & FIT','Montaj kesiti':'Assembly cross-section','Temsilî ölçülendirilmiş kesit; üçgen ağ ve nominal ölçüler esas alınır.':'Illustrative dimensioned section; actual mesh coordinates and nominal dimensions control the result.',
'Ağ / dosya':'Mesh / file','3MF indir':'Download 3MF','Montajı 3MF olarak indir':'Download assembly 3MF','Ön gövdeyi ayrı indir':'Download front frame','Arka kapağı ayrı indir':'Download back plate','1. parçayı ayrı indir':'Download part 1','2. parçayı ayrı indir':'Download part 2',
'Montaj dosyası parçaları oturmuş konumda tutar; aynı tabla baskısı için değil. Ayrı parçaları dilimleyicide tablaya yerleştir.':'The assembly export preserves fitted positions and is not a print layout. Arrange separate parts on the slicer build plate.',
'Fiziksel fit ve baskı teyidi bekliyor: tolerans kuponu, gerçek slicer katmanları ve numune baskı gereklidir. Kapak bu örnekte geçme boşlukludur, kilitleme/mandal eklenmemiştir.':'Physical fit and printing are unverified: use a tolerance coupon, actual slicing and a physical test print. The demo back plate has clearance but no locking latch.',
'Varsayılan yazıcı zarfı: 260 × 260 × 260 mm. Nozzle ve dilimleme profili ayrıca seçilmelidir. Analitik ölçüler ve mesh topoloji kontrolleri üretim güvenliği veya fiziksel dayanım onayı değildir. Dosyanın üretim amaçlı son değerlendirmesi slicer ve basılı numune ile yapılır.':'Default printer envelope: 260 × 260 × 260 mm. Choose the nozzle and slicing profile separately. Geometric dimensions and mesh topology are not production-safety or strength certification. Validate the final file in a slicer and physical test print.',
'Ölçek %10 ile %300 arasında olmalı.':'Scale must be between 10% and 300%.','Giriş alanlarının alt/üst sınırlarını kontrol et.':'Check the input limits.','Bu ölçülerle geçerli çerçeve oluşturulamıyor. Kenar, derinlik ve boşluk değerlerini kontrol et.':'Cannot create a valid frame with these dimensions. Check border, depth and clearance.',
'Ayrı gör':'Isolate','Toplam zarf':'Overall envelope','Yazıcı · tekil parçalar':'Printer · individual parts','Yazıcı zarfında':'Inside printer envelope','Yazıcı zarfı dışında':'Outside printer envelope','Montaj zarfı':'Assembly envelope','Görünür pencere':'Visible opening','Kapak yuvası':'Back plate recess','Kapak dış ölçüsü':'Back plate dimensions','Derinlikte boşluk':'Axial clearance',
'Nominal çakışma: kapak/fotoğraf yuvaya sığmaz ya da sürtünme boşluğu yok.':'Nominal interference or zero clearance: back plate/photo may not fit the recess.',
'Nominal ölçüler sığıyor fakat yan boşluk 0,20 mm’den az: tolerans testi öncelikli.':'Nominal dimensions fit but side clearance is less than 0.20 mm; prioritize a tolerance coupon.',
'Nominal ölçülerde kapak ve fotoğraf yuvaya sığıyor. Yan ve derinlik boşlukları var; kilit/ağırlık/fiziksel geçme teyit edilmedi.':'The back plate and photo fit nominally. Side and axial gaps exist; locking, load and physical fit are unverified.',
'En az bir parça yazıcı zarfını aşıyor.':'At least one part exceeds the printer envelope.',
'Gövde yuvası ve kapağın derinlik kesiti':'Frame recess and back plate section','Boşluk/kenar:':'Clearance/edge:','Yuva derinliği':'Recess depth','fotoğraf + kapak':'photo + back plate','kalan':'remaining',
'İçe aktarılan dosyada parça ölçüsü, mesh ve yazıcı zarfı hesaplanır. Geçme toleransı otomatik tasarlanmaz. Çakışma sonucu ayrı panelde gösterilir.':'Imported files are checked for part dimensions, mesh topology and the printer envelope. Fit tolerances are not redesigned. Collision results appear in the separate panel.',
'İçe aktarılan biçimde ilişki noktaları tanımlı değil. 3D ve ayrılmış parça görünümünü kullan.':'Imported geometry has no mating constraints. Use the 3D and exploded part views.',
'Bağlı bileşen':'Connected components','Geçersiz / yön hatası':'Invalid / winding conflicts','İşaretli nominal hacim':'Nominal mesh volume','3MF ZIP doğrulaması başarısız.':'3MF ZIP integrity check failed.','üçgen':'triangles','Kenar / yön':'Edges / winding','Kapalı / tutarlı':'Closed / consistent','Kontrol gerekli':'Review needed','açık/çoklu':'open or non-manifold','Ön görünüm':'Front view','Arka görünüm':'Rear view','Yan görünüm':'Side view','Serbest 3D':'Free 3D',
'Dosyalar birlikte 40 MB sınırını aşıyor.':'Combined files exceed the 40 MB limit.','Dosyalar işleniyor…':'Reading files…','Geometri bulunamadı.':'No geometry found.','İçe aktarılan ağ · dosyadaki build konumları korunur.':'Imported meshes · original build positions are preserved.',
'Bu dosyaların orijinal koordinatları korunur. Ayrıştırma yalnız görünüm amaçlıdır; bağlantı eşleme otomatik değildir. STL dosyalarının aynı koordinat sisteminde olması gerekir.':'Original coordinates are preserved. Exploding is for inspection only; mating constraints are not inferred. STL files must share a coordinate system.',
'parça okundu.':'parts loaded.','dosya':'files','Açılamadı:':'Could not open:',
'STL koordinatları geçersiz.':'Invalid STL coordinates.','200.000 üçgen sınırı.':'200,000 triangle limit.','STL biçimi geçersiz veya çok büyük.':'Invalid or oversized STL.','3MF ZIP arşivi geçersiz.':'Invalid 3MF ZIP archive.','ZIP dizini geçersiz.':'Invalid ZIP directory.','3MF model boyutu çok büyük.':'3MF model is too large.','Desteklenmeyen ZIP sıkıştırması.':'Unsupported ZIP compression.','3MF model XML bulunamadı.':'No 3MF model XML found.','3MF XML geçersiz.':'Invalid 3MF XML.','Çok katmanlı veya döngüsel 3MF.':'Nested or cyclic 3MF.','Harici model bölümü eksik.':'External model section is missing.','3MF koordinat veya üçgen dizini geçersiz.':'Invalid 3MF coordinates or triangle index.','3MF’te basılabilir build nesnesi bulunamadı.':'No printable build objects found in the 3MF.','Dosya yok':'No file',
'Üçgen ağlar taranıyor…':'Screening triangle meshes…','En az iki basılabilir parça gerekiyor.':'At least two printable parts are required.','Tarama sınırı aşıldı.':'Screening limit exceeded.',
'Çakışma saptandı':'Overlap detected','Temas saptandı':'Boundary contact detected','Ayrık':'Separate','Belirsiz':'Uncertain','Tarama tamamlanamadı':'Screening incomplete','Kontrol tamamlandı':'Screening complete','Taranıyor':'Screening',
'Hacim çakışması':'Volumetric overlap','Yüzey teması':'Boundary contact','Ayrık parçalar':'Separated parts','Belirsiz / eksik':'Uncertain / incomplete',
'Temas var; hacim çakışmasına dair kanıt yok, ancak küçük çakışmalar dışlanamaz.':'Contact found; no interior overlap witness, but tiny overlaps may remain undetected.',
'AABB kutuları ayrık.':'Part bounding boxes are separated.','Yüzeyler ayrı; bileşenler birbirinin içinde değil.':'Surfaces are separate; components are not contained in one another.',
'Yüzeyler çapraz kesişiyor.':'Surfaces cross transversely.','Bir kapalı bileşen diğer ağın içinde.':'A closed component is inside the other mesh.','İki kapalı ağın ortak iç noktası bulundu.':'A shared interior point was found in both closed meshes.',
'Kutu zarfı temas düzleminde; pozitif hacim kesişimi yok (sayısal tolerans içinde).':'Bounding boxes meet at a plane/edge; no volumetric overlap beyond numeric tolerance.',
'Açık veya tutarsız ağda temas var; hacim sınıflandırılamadı.':'Open or inconsistent mesh contact; volume classification is uncertain.',
'Açık veya tutarsız ağ; iç/dış güvenilir belirlenemiyor.':'Open or inconsistent mesh; inside/outside cannot be classified reliably.',
'İçerme noktası sayısal olarak belirsiz.':'Containment test was numerically ambiguous.',
'Geçersiz geometri.':'Invalid geometry.','Tarama bütçesi doldu.':'Screening budget exhausted.','Sayısal hata.':'Numerical uncertainty.',
'Çifti göster':'Inspect pair','çift':'pairs','geometri testi':'geometry tests','ms':'ms','Yüzey saptaması':'Surface detection',
'İnceleme bütçesine ulaşıldı; bazı çiftler belirsiz.':'The screening budget was exhausted; some pairs remain uncertain.',
'Bu tarama en fazla 32 parça, toplam 75.000 üçgen ve parça başına 40.000 üçgen işler. Büyük dosyayı daha küçük parçalara ayır.':'Screening supports up to 32 parts, 75,000 total triangles and 40,000 triangles per part. Split larger assemblies.',
'Geometri şu an geçersiz; önce ölçüleri düzelt.':'Geometry is currently invalid; correct the dimensions first.',
'Tarama başarısız; sonuç doğrulanamadı.':'Screening failed; no result is verified.',
'Parça çiftleri, birleşik konumda incelendi.':'Part pairs screened at assembled positions.'
};
let lang='en';try{if(['tr','en'].includes(localStorage.getItem('printfit-language')))lang=localStorage.getItem('printfit-language')}catch{}
const t=s=>lang==='en'?(EN[s]??s):s;
const staticText=[],staticAttr=[];
function capture(){const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;while((node=walker.nextNode())){let p=node.parentElement;if(!p||['SCRIPT','STYLE','OPTION'].includes(p.tagName))continue;let raw=node.nodeValue,key=raw.trim();if(EN[key])staticText.push({node,raw,key})}
 for(let el of document.querySelectorAll('[aria-label],[title]'))for(let attr of ['aria-label','title']){let key=el.getAttribute(attr);if(key&&EN[key])staticAttr.push({el,attr,key})}
}
function setLanguage(value){lang=value==='tr'?'tr':'en';try{localStorage.setItem('printfit-language',lang)}catch{}document.documentElement.lang=lang;document.title=lang==='en'?'PrintFit 3D | Assembly workbench':'PrintFit 3D | Montaj atölyesi';for(let {node,raw,key} of staticText)if(node.isConnected)node.nodeValue=raw.replace(key,t(key));for(let {el,attr,key} of staticAttr)if(el.isConnected)el.setAttribute(attr,t(key));return lang}
const locale=()=>lang==='tr'?'tr-TR':'en-US';
root.PrintFitI18n={t,capture,setLanguage,locale,getLanguage:()=>lang};
})(window);

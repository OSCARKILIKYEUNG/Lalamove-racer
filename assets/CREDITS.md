# 機場素材來源

| 素材 | 作者及來源 | 專案使用方式 |
| --- | --- | --- |
| `amv_a350.glb`、`amv_a380.glb`、`amv_b787.glb`、`amv_evtol.glb` | [AMVLab Aircraft Models](https://github.com/amvlab/aircraft-models)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | A350-900、A380 和 787-9 按翼展、機身長度和高度調整，統一機頭方向，再匯出 `airport-*.glb`。eVTOL 檔案沿用原版，遊戲內調整尺寸。Blender 機場場景亦包含改編飛機模型。 |
| `khronos_traffic_cone.glb` | [Traffic Cone](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/TrafficCone) 由 hinndia 製作，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。Asphalt 02 貼圖出自 Rob Tuytel / Poly Haven，CC0。 | 遊戲內調整為 0.75 米高。 |
| `textures/airport/asphalt_track_*.jpg` | [Asphalt Track](https://polyhaven.com/a/asphalt_track)，Dimitrios Savva，[CC0](https://polyhaven.com/license) | 原版航空跑道及高架賽道路面的攝影細節層。使用 1K 色彩、法線和粗糙度圖。 |
| `textures/airport/concrete_floor_01_*.jpg` | [Concrete Floor 01](https://polyhaven.com/a/concrete_floor_01)，Rob Tuytel，[CC0](https://polyhaven.com/license) | 停機坪水泥面。使用 1K 色彩、法線和粗糙度圖。 |
| `concrete_wall_009_*.jpg`、`grass_path_3_*.jpg` | [Concrete Wall 009](https://polyhaven.com/a/concrete_wall_009) 和 [Grass Path 3](https://polyhaven.com/a/grass_path_3)，[CC0](https://polyhaven.com/license) | 橋墩的模板痕迹與跑道草肩的攝影 PBR。 |
| `kloppenheim_06_puresky_2k.hdr` | [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky)，[CC0](https://polyhaven.com/license) | 攝影天空及遊戲環境反射。 |
| `airport-lantau-backdrop.glb` | [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，Terrarium 公開高程資料 | 取樣大嶼山周邊地形，整理虛構機場用的海岸背景。 |
| `environments/qwantani_sunset_puresky_2k.hdr` | [Qwantani Sunset (Pure Sky)](https://polyhaven.com/a/qwantani_sunset_puresky)，攝影 Greg Zaal，後製 Jarod Guest，[CC0](https://polyhaven.com/license) | 機場日落天空及光照。 |
| `environments/venice_sunset_1k.hdr` | [Venice Sunset](https://polyhaven.com/a/venice_sunset)，Greg Zaal，[CC0](https://polyhaven.com/license) | 原版佈局機場的環境反射及 HiAce Blender 材質檢查。 |
| `textures/airport/deck/road-*.png` | 由原遊戲路面紋理匯出 | Blender 組裝檔使用的原版標線、接縫、粗糙度及法線貼圖。 |
| `airport-pavilion.glb`、`airport-vault-hangar.glb` | 依照原遊戲尺寸輪廓在 Blender 製作。客運樓細節參考[香港機場相片](https://www.hongkongairport.com/en/media-centre/gallery/photos.page)。 | 原客運樓、B1、B2 及機庫位置的替換網格。 |
| 客運樓、機庫及兩座登機橋的組件 | [Innerscene 客運樓](https://www.innerscene.com/tools/library/3d-parts/airport-terminal-dac2ab00)、[Tevy 機庫](https://tevy.dev/models/aircraft-hangar)、[Tevy 登機橋](https://tevy.dev/models/jet-bridge)，CC0 | 按原有建築及登機橋的接合位置調整。 |
| `airport-terminal-1-ref.glb` | 用戶提供的 [Innerscene Regional Airport Terminal](https://www.innerscene.com/tools/library/3d-parts/regional-airport-terminal-120-x-40-m-with-control-tower-gene-6611226e)，CC0 | 採用原尺寸客運樓、入口上蓋及塔樓，按 Terminal 1 原有位置和朝向安裝。 |
| `airport-apron-bus.glb`、`airport-catering-truck.glb` | [Innerscene 停機坪巴士](https://www.innerscene.com/tools/library/3d-parts/airport-apron-bus-302572c1)、[Mint 配餐升降車](https://mint.gg/free-3d-models/airport-catering-truck)，CC0 | 按原有停放位置及巡航路線加入。 |
| `airport-baggage-train.glb`、`airport-pushback-detail.glb`、`airport-follow-me.glb` | [Tevy 行李牽引車](https://tevy.dev/models/baggage-tractor)、[Tevy 推機車](https://tevy.dev/models/pushback-tug)、[3DAssets 車隊](https://3dassets.dev/assets/car-park-and-road-vehicle-fleet-ambulance-response-est-505d3afe)，CC0 | 調整重心、車輪與車頂警示燈，並重做引導車塗裝。 |
| `airport-trackside-fixtures.glb` | [3DAssets Taxiway Sign](https://3dassets.dev/assets/airport-terminal-and-ground-operations-taxiway-sign-ca15aa0b)（CC0）、[Polyfork PAPI Unit](https://polyfork.dev/asset/papi-unit-adc7c4)（CC BY 4.0） | 在 Blender 改編外殼及底座，重做五金與光學組件。[改編說明與實物參照](TRACKSIDE-SOURCES.md) |
| `open/vinish-container-loader.glb`、`open/vinish-belt-loader.glb` | [「Container Loader」及「Belt Loader」由 vinish.dev 製作](https://vinish.dev/free-3d-models/airport-ground-vehicles)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 兩款原始 GLB 按原有貨運停機坪位置擺放。 |
| `airport-ref-guide-buggy.glb`、`airport-ref-catering-truck.glb`、`airport-ref-passenger-stairs.glb` | 用戶提供的 `ref/airport-car.zip`、`ref/airport-catering-truck.zip`、`ref/airport-stairs.zip`。壓縮檔未附授權資料。 | 匯入 Blender 並匯出為遊戲 GLB。引導車接到原巡邏路線，配餐車接到原地勤停放點，登機梯放於停機坪。 |
| `airport-ref-apron-marker.glb` | 用戶提供的 `ref/airport-sign.zip`。壓縮檔未附授權資料。 | 保留雙面懸掛外殼，重做出發及抵達文字，安裝於 Terminal 1 上蓋下方。 |
| `lalamove_kei_van.glb`、`open/tevy-kei-van.glb` | [Tevy Kei Van](https://tevy.dev/models/kei-van)，CC0 | Kei Van 試用素材。以 Tevy 車殼與四輪為基礎，重新配橙色車身及 Lalamove 車貼。原版 Meshopt 已解開，KTX2 貼圖已轉為內嵌 PNG。 |
| `lalamove_ref_hiace.glb` | 用戶提供的 `ref/2005-toyota-hiace.zip` 中的 `source/Hiace.glb`。檔案未附作者和授權資料。 | 以提供的車身和車輪改編，接上轉向、車輪旋轉和煞車燈。車貼參照 [Lalamove 香港全車貼](https://www.lalamove.com/zh-hk/drivernews_fullwraping) 和 [款式對照](https://www.lalamove.com/zh-hk/2024sticker_update)。 |
| `open/innerscene-panel-van-medium.glb` | [Innerscene Panel Van Medium](https://www.innerscene.com/tools/library/3d-parts/panel-van-medium-34ef7cf5)，CC0 | 備用 Van 素材，使用原始 GLB。 |
| `textures/airport/billboards/` | [Lalamove 香港優惠碼](https://www.lalamove.com/zh-hk/lalamove-promo-code)、[Lalamove 香港獎賞計劃](https://www.lalamove.com/en-hk/lalamove-rewards) | 路側廣告用獲確認的 LALANEW 排版及官方白色 Rewards 標誌。 |

消防局按照片重新建模。[香港消防處年報照片](https://www.hkfsd.gov.hk/images/review_11/tc_eng/4_operations.pdf#page=18)

A350-1000、控制塔、登機橋、加油車、消防車、LD3 行李拖架及 Lalamove 標誌圖源自原遊戲素材。新版保留這些來源檔，並把按場景尺度調整的檔案匯出到 models 資料夾。Lalamove 和車廠標記沿用各自品牌。

## 微縮寵物美容店素材

| 場景素材 | 來源及改編 |
| --- | --- |
| 櫥窗、貨櫃、浴盆、美容枱、接待枱及商品 | Blender 原創模型。店內功能及空間參考 [Paw 寵物洗護店](https://studiomateriality.com/branding/paw-2/) 和 [Bark Royale 實景](https://streamlinearchitects.com/projects/bark-royale.html)。擺設密度、木工細節與照明參考 [Warner Bros. Studio Tour 的 Diagon Alley 搭景](https://www.wbstudiotour.co.uk/the-experience/explore-the-tour/sets/diagon-alley/)。 |
| 橡木地板及木櫃 PBR | [Poly Haven Oak Wood Planks](https://polyhaven.com/a/oak_wood_planks) 及 [Wood Table 001](https://polyhaven.com/a/wood_table_001)，CC0。 |
| 成年犬、幼犬和貓 | 沿用用戶提供的 dog.zip、dog-puppy.zip 及 bicolor-cat.zip 內的模型與貼圖。為美容枱上的狗製作轉頭和搖尾動作，幼犬與貓沿用原有骨架製作抱持、轉頭、眨眼和擺尾。 |
| 送遞員及護理員 | 人體、髮型、服裝基礎網格來自 [CharacterCreator](https://github.com/kblood/CharacterCreator/tree/master/output)（[輸出素材 CC0](https://github.com/kblood/CharacterCreator/blob/master/LICENSE-NOTES.md)）。制服、圍裙、梳毛刷及動作在 Blender 製作。制服標誌沿用專案內的 Lalamove 車貼。 |
| 模型路及 HiAce | 採用原版 HiAce 模型與機場實物瀝青貼圖。店內佈局與道路均為原創，車身相對店內家具採用 1:32 比例。 |

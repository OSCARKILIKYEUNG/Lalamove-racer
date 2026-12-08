# Airport ground fleet sources

The game models use metres, +Y up and +Z forward. Their existing world anchors and patrol curves supply movement. Animated wheel nodes carry an `airportWheelRadius` value in metres.

| Runtime GLB | Author and source | Adaptation |
| --- | --- | --- |
| `airport-apron-bus.glb` | [Innerscene airport apron bus](https://www.innerscene.com/tools/library/3d-parts/airport-apron-bus-302572c1), CC0 1.0 | Oriented and grounded in Blender. Added light clusters, mirrors, destination display, roof vents and individually pivoted wheels with the source UVs. Adjusted the glass and orange sill livery. |
| `airport-catering-truck.glb` | [Mint airport catering truck](https://mint.gg/free-3d-models/airport-catering-truck), CC0 1.0 | Brought the textured mesh to a 2.55 × 8.45 × 6.65 m raised vehicle envelope. |
| `airport-follow-me.glb` | [3DAssets.dev response estate](https://3dassets.dev/assets/car-park-and-road-vehicle-fleet-ambulance-response-est-505d3afe), CC0 1.0 | Reworked the source into an apron guide car with surface-fitted black and yellow checks, amber roof lighting, a readable FOLLOW ME sign and retained wheel pivots. |
| `airport-baggage-train.glb` | [Tevy baggage tractor and carts](https://tevy.dev/models/baggage-tractor), CC0 1.0 | Origin on the lead tractor, retaining its three covered carts and wheel pivots. Added the amber beacon socket. |
| `airport-pushback-detail.glb` | [Tevy aircraft pushback tug](https://tevy.dev/models/pushback-tug), CC0 1.0 | Origin at the tractor chassis rather than the combined towbar envelope. Preserved the textured cab, towbar, tyres and wheel pivots. |

The editable assembly is [airport-fleet.blend](../../blender/airport-fleet.blend). To regenerate the GLBs, download the original bus, catering truck and response estate from the sources above into the same folder as `bus.glb`, `catering.glb` and `estate.glb`. The Blender script reads both Tevy inputs from the repository.

```powershell
blender --background --python-exit-code 1 --python blender/build_airport_fleet.py -- <source-model-folder>
```

The bus details follow the wide, six-door apron bus configuration. The raised catering truck uses a vehicle envelope informed by commercial high-lift equipment. The civilian guide car uses the checkered-livery and amber-beacon cues of airport operations vehicles. [COBUS 3000 specifications and photos](https://www.cobus-industries.com/produkte/cobus-3000/) · [Mallaghan high-lift specifications](https://www.leitner.it/wp-content/uploads/2022/07/Technical-Specification-CT4000-Main-R01.pdf#page=2) · [FAA ground vehicle guide](https://www.faasafety.gov/files/gslac/courses/content/670/2026/Ground_Vehicle_Guide_Proof_Final.pdf#page=3)

## A350-1000

`airport-a350-detail.glb` adapts the aircraft asset from the original game. It retains the established metre-scale geometry and turbine pivots. The new composite paint and roughness UVs, six wraparound cockpit panes, passenger windows, door surrounds, wing control seams and fictional Lalamove Air titles are editable in [airport-a350-detail.blend](../../blender/airport-a350-detail.blend). [Airbus A350-1000 dimensions and photographs](https://www.aircraft.airbus.com/en/aircraft/a350/a350-1000)

```powershell
blender --background --python-exit-code 1 --python blender/build_airport_airframe.py
```

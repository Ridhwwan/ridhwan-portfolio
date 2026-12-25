export type CadModel = {
  id: string;
  name: string;
  /** One line describing the model. */
  description: string;
  /** The best isometric/3D thumbnail for the card. */
  thumbnail: string;
  /** All available views for a gallery or lightbox. */
  views: { src: string; alt: string }[];
  /** Onshape shareable link — opens in a new tab. */
  link: string;
  /** Onshape drawing link — opens the dimension drawing in Onshape. */
  drawingLink?: string;
  /** Dominant colour of the model, used to tint the card background. */
  color: string;
  /** Optional tags shown as badges on the card and modal. */
  tags?: string[];
};

/** Models listed newest-first (order given to Claude). */
export const cadModels: CadModel[] = [
  {
    id: "mounting-bracket",
    name: "Mounting Bracket",
    description: "A cylindrical boss bracket with twin mounting ears, through bore, and a slotted clamp feature, used in shaft supports, bearing housings, and mechanical fixture assemblies.",
    thumbnail: "/cad/mounting-bracket/iso.png",
    views: [
      { src: "/cad/mounting-bracket/iso.png", alt: "Shaded bottom isometric" },
      { src: "/cad/mounting-bracket/iso2.png", alt: "Shaded isometric" },
      { src: "/cad/mounting-bracket/front.png", alt: "Shaded front view" },
      { src: "/cad/mounting-bracket/back.png", alt: "Shaded back view with slot" },
      { src: "/cad/mounting-bracket/side.png", alt: "Shaded side with bore visible" },
      { src: "/cad/mounting-bracket/iso3.png", alt: "Shaded isometric alternate angle" },
      { src: "/cad/mounting-bracket/wireframe.png", alt: "Wireframe isometric" },
      { src: "/cad/mounting-bracket/wireframe-transparent.png", alt: "Wireframe transparent isometric" },
      { src: "/cad/mounting-bracket/wireframe-flat.png", alt: "Wireframe flat projection" },
    ],
    link: "https://cad.onshape.com/documents/42baa17062a7278890b41349/w/2612e5859121750d0dd0036c/e/8f6ea4a103b6ca882bbc855f?renderMode=0&leftPanel=false&uiState=6b2e0f23f7f19c9a1cfbf067",
    color: "#3d4451",
  },
  {
    id: "left-hand-bracket",
    name: "Left Hand Bracket",
    description: "A U shaped mounting bracket with a cylindrical boss, through hole, and slotted mounting tabs, used in linkage supports, sensor mounts, and actuator housings.",
    thumbnail: "/cad/left-hand-bracket/iso.png",
    views: [
      { src: "/cad/left-hand-bracket/iso.png", alt: "Shaded isometric" },
      { src: "/cad/left-hand-bracket/front.png", alt: "Shaded front view" },
      { src: "/cad/left-hand-bracket/right.png", alt: "Shaded right side" },
      { src: "/cad/left-hand-bracket/back.png", alt: "Shaded back view" },
      { src: "/cad/left-hand-bracket/wireframe-transparent.png", alt: "Wireframe transparent isometric" },
      { src: "/cad/left-hand-bracket/wireframe.png", alt: "Wireframe isometric" },
      { src: "/cad/left-hand-bracket/iso2.png", alt: "Shaded isometric alternate angle" },
      { src: "/cad/left-hand-bracket/planes.png", alt: "Isometric with reference planes" },
    ],
    link: "https://cad.onshape.com/documents/26280b586935be143649ae8a/w/c3810733f3fda1cc46ba9cf4/e/54dbfa9b2e54de15a35db3bc?renderMode=0&uiState=6b294879f57bf1d8282cd611",
    color: "#3d4451",
  },
  {
    id: "stepped-shaft",
    name: "Stepped Shaft",
    description: "A multi-diameter stepped shaft with shoulder transitions and reduced end sections, used in gearboxes, motor drives, and bearing assemblies.",
    thumbnail: "/cad/stepped-shaft/iso.png",
    views: [
      { src: "/cad/stepped-shaft/iso.png", alt: "Shaded isometric" },
      { src: "/cad/stepped-shaft/drawing.png", alt: "Dimension drawing" },
      { src: "/cad/stepped-shaft/top.png", alt: "Top view" },
      { src: "/cad/stepped-shaft/iso2.png", alt: "Shaded isometric alternate angle" },
    ],
    link: "https://cad.onshape.com/documents/682d3ca4edf8bff4c87442f9/w/6632f3000b9c297dbc513722/e/e1a64d27ef939a00d523acab?renderMode=3&uiState=6b2946aba3df85008ca8579a",
    drawingLink: "https://cad.onshape.com/documents/682d3ca4edf8bff4c87442f9/w/6632f3000b9c297dbc513722/e/e1a64d27ef939a00d523acab?renderMode=3&uiState=6b2946aba3df85008ca8579a",
    color: "#6a7a8a",
  },
  {
    id: "shark-arm",
    name: "Shark Arm",
    description: "A mechanical linkage arm with a keyed shaft and pivot joints, used in robotic actuators and industrial automation.",
    thumbnail: "/cad/shark-arm/iso.png",
    views: [
      { src: "/cad/shark-arm/iso.png", alt: "Shaded isometric" },
      { src: "/cad/shark-arm/drawing.png", alt: "Dimension drawing" },
      { src: "/cad/shark-arm/front.png", alt: "Front view" },
      { src: "/cad/shark-arm/iso2.png", alt: "Shaded isometric alternate angle" },
    ],
    link: "https://cad.onshape.com/documents/4ac670730bd8f853bb836600/w/d06f4a4682abb48eeb1b621f/e/8ac5fc44653c9e35e58f436c?renderMode=0&uiState=6b1c3a9232b6ddc104a7bb37",
    drawingLink: "https://cad.onshape.com/documents/4ac670730bd8f853bb836600/w/d06f4a4682abb48eeb1b621f/e/8ac5fc44653c9e35e58f436c?renderMode=0&uiState=6b1c3a9232b6ddc104a7bb37",
    color: "#5a6a7a",
  },
  {
    id: "perfume-bottle",
    name: "Perfume Bottle",
    description: "A faceted glass perfume bottle with a fitted base cover, used in cosmetic packaging and retail display.",
    thumbnail: "/cad/perfume-bottle/glass-iso.png",
    views: [
      { src: "/cad/perfume-bottle/glass-iso.png", alt: "Perfume glass shaded isometric" },
      { src: "/cad/perfume-bottle/glass-front.png", alt: "Perfume glass shaded front" },
      { src: "/cad/perfume-bottle/glass-wireframe.png", alt: "Perfume glass wireframe front" },
      { src: "/cad/perfume-bottle/glass-iso2.png", alt: "Perfume glass translucent isometric" },
      { src: "/cad/perfume-bottle/base-iso.png", alt: "Perfume base cover shaded isometric" },
      { src: "/cad/perfume-bottle/base-wireframe.png", alt: "Perfume base cover wireframe" },
      { src: "/cad/perfume-bottle/base-side.png", alt: "Perfume base cover side profile" },
    ],
    link: "https://cad.onshape.com/documents/8c51ed8f82faeb6ee7e1fa3a/w/53cf9d5bff5d7e0ada1ee90e/e/5fed2f73e348d50736f7b006?renderMode=0&uiState=6b185709d018d85d8e6ffb25",
    color: "#1a3a7c",
    tags: ["Multi-parts"],
  },
  {
    id: "pivot-flange",
    name: "Pivot Flange",
    description: "A flanged mounting plate with a central pivot bore and bolt holes, used in rotating assemblies and hinge mechanisms.",
    thumbnail: "/cad/pivot-flange/iso.png",
    views: [
      { src: "/cad/pivot-flange/iso.png", alt: "Shaded isometric" },
      { src: "/cad/pivot-flange/front.png", alt: "Front view" },
      { src: "/cad/pivot-flange/top.png", alt: "Top view" },
      { src: "/cad/pivot-flange/side.png", alt: "Side profile" },
    ],
    link: "https://cad.onshape.com/documents/98d3a6174a01f9be6a9fe7fa/w/c35b7de61833cc1dfc30e104/e/e01ed8c4f6b082f8bb21f6eb?renderMode=0&uiState=6b16563ecc8cf18a0a19dcea",
    color: "#3d3d3d",
  },
  {
    id: "post-cap",
    name: "Post Cap",
    description: "A decorative cap that fits over a fence or railing post, used in outdoor fencing and deck construction.",
    thumbnail: "/cad/post-cap/iso.png",
    views: [
      { src: "/cad/post-cap/iso.png", alt: "Shaded isometric" },
      { src: "/cad/post-cap/iso2.png", alt: "Shaded isometric alternate angle" },
      { src: "/cad/post-cap/front.png", alt: "Wireframe front view" },
      { src: "/cad/post-cap/side.png", alt: "Wireframe side view" },
    ],
    link: "https://cad.onshape.com/documents/5dc295a86b94b72c08621802/w/686b75f1d288e28b4146d4b1/e/6134e0af896135afc48a0a39?renderMode=3&leftPanel=false&uiState=6b0ef0ec9615867cb8ce5606",
    color: "#c0392b",
  },
  {
    id: "pipe-saddle-clamp",
    name: "Pipe Saddle Clamp",
    description: "A U-bolt saddle clamp for securing pipes to a flat surface, used in plumbing installations and structural pipe supports.",
    thumbnail: "/cad/pipe-saddle-clamp/iso.png",
    views: [
      { src: "/cad/pipe-saddle-clamp/iso.png", alt: "Shaded isometric" },
      { src: "/cad/pipe-saddle-clamp/front.png", alt: "Front view" },
      { src: "/cad/pipe-saddle-clamp/side.png", alt: "Side profile" },
      { src: "/cad/pipe-saddle-clamp/wireframe.png", alt: "Wireframe isometric" },
      { src: "/cad/pipe-saddle-clamp/drawing.png", alt: "Dimension drawing" },
    ],
    link: "https://cad.onshape.com/documents/44804a9e7ec250d3e11bf590/w/d12da28f8f701fc2932041ce/e/8d4d156a3b31c1126862e2f4?renderMode=0&uiState=6b0d7ccba3af4a0fa655e9f2",
    drawingLink: "https://cad.onshape.com/documents/44804a9e7ec250d3e11bf590/w/d12da28f8f701fc2932041ce/e/cf88040c16dc37be19980d86",
    color: "#7f8c8d",
  },
  {
    id: "curved-stack",
    name: "Curved Stack",
    description: "A set of stacked curved plates with uniform spacing, used in heat exchangers and ventilation fin assemblies.",
    thumbnail: "/cad/curved-stack/iso.png",
    views: [
      { src: "/cad/curved-stack/iso.png", alt: "Shaded isometric" },
      { src: "/cad/curved-stack/front.png", alt: "Front profile" },
      { src: "/cad/curved-stack/wireframe.png", alt: "Wireframe isometric" },
    ],
    link: "https://cad.onshape.com/documents/09f8fe063147303884b98fbe/w/c2171cde4d1b441b9eb7bfef/e/472360a6c41c229f0a482941?renderMode=0&leftPanel=false&uiState=6b0b03c37bc1d466f7b5a752",
    color: "#95a5a6",
  },
  {
    id: "simple-pin",
    name: "Simple Pin",
    description: "A cylindrical dowel pin with a chamfered end and head cap, used for aligning machine parts and securing joints.",
    thumbnail: "/cad/simple-pin/iso.png",
    views: [
      { src: "/cad/simple-pin/iso.png", alt: "Shaded isometric" },
      { src: "/cad/simple-pin/front.png", alt: "Shaded front" },
      { src: "/cad/simple-pin/iso2.png", alt: "Isometric with cap detail" },
      { src: "/cad/simple-pin/wireframe.png", alt: "Wireframe isometric" },
    ],
    link: "https://cad.onshape.com/documents/7cfd0222b522440bdea785e1/w/70617e9105699906ffd294c9/e/fbc03ccb19423c850efbbc87?renderMode=1&uiState=6b0b0340e2ab6704c7bcec6d",
    color: "#3d3d3d",
  },
  {
    id: "horse-shoe",
    name: "Horse Shoe",
    description: "A traditional horseshoe with nail holes and toe clip, used in farriery to protect hooves on hard terrain.",
    thumbnail: "/cad/horse-shoe/iso.png",
    views: [
      { src: "/cad/horse-shoe/iso.png", alt: "Shaded isometric" },
      { src: "/cad/horse-shoe/front.png", alt: "Shaded front" },
      { src: "/cad/horse-shoe/wireframe.png", alt: "Wireframe isometric" },
      { src: "/cad/horse-shoe/wireframe-front.png", alt: "Wireframe front" },
    ],
    link: "https://cad.onshape.com/documents/525f630bb02a0b19941f3201/w/546bda0c0cf96829dcd1addb/e/c6e572f82f703952f5192524?renderMode=0&uiState=6b0b022ca3af4a0fa64dbcd2",
    color: "#7f8c8d",
  },
  {
    id: "rocket-with-shaft",
    name: "Rocket With Shaft",
    description: "A threaded cylindrical shaft with a conical flange base, used in valve assemblies, plunger mechanisms, and guided actuation systems.",
    thumbnail: "/cad/rocket-with-shaft/iso.png",
    views: [
      { src: "/cad/rocket-with-shaft/iso.png", alt: "Shaded isometric" },
      { src: "/cad/rocket-with-shaft/front.png", alt: "Shaded front close-up" },
      { src: "/cad/rocket-with-shaft/wireframe.png", alt: "Wireframe isometric" },
      { src: "/cad/rocket-with-shaft/wireframe-front.png", alt: "Wireframe front" },
    ],
    link: "https://cad.onshape.com/documents/9ca2388717f44bf22d436130/w/e63df98e5f72e44ac210e619/e/06ee1d1cf4adb68b9b5f1bbd?renderMode=0&uiState=6b294725ad51bc5136cc918a",
    color: "#4a5568",
  },
  {
    id: "sink-drain-washer",
    name: "Sink Drain Washer",
    description: "A flat rubber washer sized for a standard sink drain fitting, used to create a watertight seal between the drain and basin.",
    thumbnail: "/cad/sink-drain-washer/iso.png",
    views: [
      { src: "/cad/sink-drain-washer/iso.png", alt: "Shaded isometric" },
      { src: "/cad/sink-drain-washer/front.png", alt: "Shaded front profile" },
      { src: "/cad/sink-drain-washer/wireframe.png", alt: "Wireframe isometric" },
      { src: "/cad/sink-drain-washer/wireframe-front.png", alt: "Wireframe front" },
    ],
    link: "https://cad.onshape.com/documents/1bdbbb9588b1c215de89a653/w/07524c1d3a735923e83a55d7/e/3316c583b4602d8beacc76ce?renderMode=3&uiState=6b0b02113996579b33605fdb",
    color: "#b87040",
  },
  {
    id: "spray-bottle-lid",
    name: "Lid For Spray Bottle",
    description: "A threaded screw cap with an inner seal ring for a spray bottle, used in household cleaning and personal care packaging.",
    thumbnail: "/cad/spray-bottle-lid/iso.png",
    views: [
      { src: "/cad/spray-bottle-lid/iso.png", alt: "Shaded isometric with ring" },
      { src: "/cad/spray-bottle-lid/iso2.png", alt: "Shaded isometric smooth" },
      { src: "/cad/spray-bottle-lid/wireframe.png", alt: "Wireframe front" },
      { src: "/cad/spray-bottle-lid/top.png", alt: "Wireframe top-down" },
    ],
    link: "https://cad.onshape.com/documents/dce91b043ce7f1b368cf4bcc/w/4f8ba4e599de20c3fb0b968e/e/ed0802ddeff5b56db3a88772?renderMode=0&uiState=6b0b01170350daf43050933d",
    color: "#2c3e8c",
  },
  {
    id: "letter-t",
    name: "Letter T",
    description: "An extruded block letter T with rounded edges, used as a beginner modelling exercise for extrusions and fillets.",
    thumbnail: "/cad/letter-t/iso.png",
    views: [
      { src: "/cad/letter-t/iso.png", alt: "Isometric view" },
      { src: "/cad/letter-t/front.png", alt: "Front view" },
    ],
    link: "https://cad.onshape.com/documents/073d929b9ee631620af581e4/w/b7e433c4c3f96a3b3e82f233/e/65f12ef683e8b74e8352cd70?renderMode=0&uiState=6b0b005396fef1e94580b920",
    color: "#1abc9c",
  },
  {
    id: "phone-stand",
    name: "Phone Stand",
    description: "An angled desktop stand with a cradle lip for holding a phone upright, used for hands-free video calls and media viewing.",
    thumbnail: "/cad/phone-stand/iso.png",
    views: [
      { src: "/cad/phone-stand/iso.png", alt: "Isometric view" },
      { src: "/cad/phone-stand/front.png", alt: "Front shaded view" },
      { src: "/cad/phone-stand/side.png", alt: "Side shaded view" },
      { src: "/cad/phone-stand/wireframe.png", alt: "Wireframe side view" },
    ],
    link: "https://cad.onshape.com/documents/c988468a5efa27b29548ef77/w/bb78ce0fd16796269b7bd524/e/3aea0630394a113a7892cdaf?renderMode=0&leftPanel=false&uiState=6b0b00055c27b1f97183f6b7",
    color: "#b87333",
  },
  {
    id: "table-tray",
    name: "Table Tray",
    description: "A shallow rectangular tray with raised edges for a tabletop, used for serving, organising stationery, or displaying items.",
    thumbnail: "/cad/table-tray/iso.png",
    views: [
      { src: "/cad/table-tray/iso.png", alt: "Isometric view" },
      { src: "/cad/table-tray/front.png", alt: "Front view" },
      { src: "/cad/table-tray/side.png", alt: "Side view" },
    ],
    link: "https://cad.onshape.com/documents/13cf71edf229dc2236aa290f/w/142687e6840c91b113a4d037/e/accf076572cf62e18260d1f6?renderMode=1&uiState=6b0afef034bd05f76e8685fe",
    color: "#4a4a4a",
  },
  {
    id: "clamp-base",
    name: "Clamp Base",
    description: "A flat base plate with a vertical clamp jaw and bolt slot, used in workholding fixtures and machine tool setups.",
    thumbnail: "/cad/clamp-base/iso.png",
    views: [
      { src: "/cad/clamp-base/iso.png", alt: "Isometric view" },
      { src: "/cad/clamp-base/front.png", alt: "Front view" },
      { src: "/cad/clamp-base/top.png", alt: "Top view" },
    ],
    link: "https://cad.onshape.com/document-redirect.html?d=/documents/5e50512694a562049385af69/w/a0818ce35de5ea1bc6b34570/e/72984191cb3813e52eb35db1",
    color: "#c0392b",
  },
];

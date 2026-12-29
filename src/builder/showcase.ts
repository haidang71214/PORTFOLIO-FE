import type { BlockProps, PageTheme } from "./types";

/** Mẫu dựng riêng từng trang. Câu nào cũng viết đủ ba ngôn ngữ theo thứ tự Việt~Anh~Trung */
export interface Showcase {
  id: string;
  job: string;
  style: string;
  theme?: PageTheme;
  name: string;
  hint: string;
  face: string;
  owner: [name: string, title: string, bio: string, place: string];
  /** Tranh lấy từ kho chung: bìa trước, rồi tới từng tác phẩm. Bỏ trống thì dùng bộ tranh vẽ riêng cho mẫu */
  pictures?: string[];
  /** Bốn tác phẩm, tranh lấy theo thứ tự ở /art/tac-pham */
  works: [title: string, body: string][];
  skills: string[];
  path: [place: string, role: string, body: string][];
  certificates?: [name: string, by: string][];
  articles?: [title: string, body: string, by: string][];
  results?: [title: string, value: string, unit: string][];
  research?: [title: string, body: string, by: string][];
  /** keep theo mẫu vào trang của người dùng, demo chỉ hiện lúc xem thử. "@0" là tranh bìa, "@1" tới "@4" là tác phẩm */
  blocks: [type: string, variant: string, keep?: BlockProps, demo?: BlockProps][];
}

const PICTURES = ["@1", "@2", "@3", "@4"];

export const SHOWCASE: Showcase[] = [
  {
    id: "tram-vu-tru", job: "lap-trinh", style: "pixel", face: "khue",
    name: "Trạm vũ trụ nhỏ~Little space station~小小空间站",
    hint: "Lập trình viên mê game cổ điển~For developers who love classic games~献给热爱经典游戏的程序员",
    owner: ["Trần Minh Khuê", "Lập trình viên web~Web developer~网页开发工程师", "Tôi giữ cho những hệ thống nhỏ chạy êm, và trồng cây ngay cạnh máy chủ.~I keep small systems running smoothly, with plants growing beside the servers.~我让小型系统平稳运行，也在服务器旁种花草。", "Đà Nẵng~Da Nang~岘港"],
    works: [
      ["Vườn trên sao Hoả~Garden on Mars~火星花园", "Bảng điều khiển tưới cây tự động, báo ngay khi đất khô.~A dashboard for automatic watering that warns you when the soil is dry.~自动浇水控制台，土壤一干就提醒。"],
      ["Giao hàng đêm~Night delivery~夜间配送", "Tìm đường bay ngắn nhất cho đội giao hàng ban đêm.~Finds the shortest route for a night delivery crew.~为夜间配送队寻找最短路线。"],
      ["Phòng máy của chuột~The mouse server room~老鼠机房", "Công cụ theo dõi máy chủ, đọc được trong một cái liếc mắt.~Server monitoring you can read at a glance.~一眼就能看懂的服务器监控工具。"],
      ["Ngọn hải đăng~The lighthouse~灯塔", "Thông báo tới đúng người khi có sự cố.~Alerts that reach the right person when something breaks.~出故障时把通知送到对的人。"],
    ],
    skills: ["TypeScript", "React", "NestJS", "MySQL", "Docker", "Redis"],
    path: [
      ["Studio Mây~Studio May~云朵工作室", "Lập trình viên chính~Lead developer~主程序员", "Dẫn nhóm ba người làm hệ thống đặt hàng.~Led a team of three building an ordering system.~带领三人小组开发订货系统。"],
      ["Xưởng phần mềm Sóng~Song Software~浪花软件", "Lập trình viên~Developer~程序员", "Viết giao diện và sửa những chỗ chạy chậm.~Built interfaces and fixed the slow parts.~编写界面，修复运行缓慢的部分。"],
      ["Câu lạc bộ Tin học~Computing club~计算机社团", "Người hướng dẫn~Mentor~辅导员", "Dạy các bạn mới viết dòng code đầu tiên.~Taught newcomers to write their first line of code.~教新人写下第一行代码。"],
    ],
    blocks: [
      ["menu", "bar"], ["hero", "cover", { image: "@0" }],
      ["techstack", "layers"],
      ["projects", "alternating", { title: "Nhật ký bay~Flight log~飞行日志" }],
      ["code", "typing", { title: "Lệnh mỗi sáng~Every morning's command~每天早上的命令" }, { body: "Trước khi uống cà phê, tôi hỏi thăm từng máy chủ.~Before my coffee, I check in on every server.~喝咖啡之前，我先问候每台服务器。", items: [{ name: "sang.ts", code: "const tram = await kiemTra([\"vuon\", \"kho\", \"den\"]);\n\nfor (const may of tram) {\n  if (may.khoe) continue;\n  await danhThuc(may);\n}\n\nconsole.log(\"Tất cả đã sẵn sàng\");" }] }],
      ["experience", "draw", { title: "Hành trình~The journey~旅程" }],
      ["skills", "marquee"], ["contact", "lines"], ["footer", "big"],
    ],
  },
  {
    id: "quan-pho", job: "nhiep-anh", style: "tap-chi", face: "ha",
    theme: { bg: "#eef1f0", text: "#1f2a2c", accent: "#a8481a" },
    name: "Quán phở của mẹ~Mum's noodle stall~妈妈的粉摊",
    hint: "Nhiếp ảnh ẩm thực, như một cuốn tạp chí~Food photography laid out like a magazine~像杂志一样的美食摄影",
    owner: ["Lê Thu Hà", "Nhiếp ảnh ẩm thực~Food photographer~美食摄影师", "Tôi chụp món ăn khi khói còn bốc, cùng những bàn tay đã nấu ra nó.~I photograph food while it still steams, with the hands that made it.~我在热气未散时拍下食物，也拍下做它的那双手。", "Hà Nội~Hanoi~河内"],
    works: [
      ["Bát đầu tiên~The first bowl~第一碗", "Năm giờ sáng, trước khi khách tới.~Five in the morning, before the guests arrive.~清晨五点，客人到来之前。"],
      ["Bàn tay cuốn~Rolling hands~卷春卷的手", "Loạt ảnh về những người cuốn nem cả đời.~A series on people who have rolled spring rolls all their lives.~拍摄一辈子卷春卷的人。"],
      ["Giọt cà phê~Slow drip~滴滤咖啡", "Một buổi sáng không ai vội.~A morning when nobody is in a hurry.~一个谁也不赶时间的早晨。"],
      ["Mùa quả~Fruit season~水果季", "Sạp trái cây dưới nắng sớm.~A fruit stall in early light.~晨光里的水果摊。"],
    ],
    skills: ["Ánh sáng tự nhiên~Natural light~自然光", "Bày món~Food styling~食物造型", "Chỉnh màu~Colour grading~调色", "Kể chuyện bằng ảnh~Visual storytelling~影像叙事", "Chụp tại quán~On location~实地拍摄"],
    path: [
      ["Tạp chí Bếp Nhà~Bep Nha magazine~《家厨》杂志", "Nhiếp ảnh chính~Lead photographer~首席摄影师", "Chụp trang món ăn theo mùa.~Shot the seasonal food pages.~拍摄时令美食专栏。"],
      ["Tự do~Freelance~自由职业", "Nhiếp ảnh~Photographer~摄影师", "Làm thực đơn cho các quán nhỏ trong phố.~Menus for small neighbourhood restaurants.~为街区小店拍摄菜单。"],
    ],
    blocks: [
      ["menu", "center"], ["hero", "split", { image: "@0" }],
      ["quote", "big", {}, { quote: "Món ngon nhất là món có người đợi.~The best dish is the one somebody waits for.~最好吃的，是有人等着的那一道。", name: "Mẹ tôi~My mother~我的妈妈" }],
      ["gallery", "drift", { title: "Từ bếp ra phố~From kitchen to street~从厨房到街头" }, { images: ["@1", "@2", "@3", "@4", "@0"] }],
      ["casestudy", "split", {}, { title: "Thực đơn không chữ~A menu without words~没有文字的菜单", image: "@2", problem: "Khách nước ngoài đứng trước quán mà không biết gọi gì.~Visitors stood outside the stall, unsure what to order.~外国客人站在店门口，不知道点什么。", solution: "Tôi chụp mỗi món đúng một góc, cùng một ánh sáng, đặt cạnh nhau trên một tấm bảng.~I shot every dish from one angle, in one light, side by side on a single board.~每道菜用同一角度、同一光线拍摄，并排放在一块板上。", result: "Giờ khách chỉ tay là gọi được món.~Now they just point.~现在客人用手一指就能点菜。" }],
      ["services", "list", { title: "Gói chụp~Packages~拍摄套餐" }, { items: [{ name: "Một buổi sáng~One morning~一个上午", body: "Tối đa sáu món, giao ảnh sau ba ngày.~Up to six dishes, delivered in three days.~最多六道菜，三天后交片。", price: "" }, { name: "Trọn thực đơn~Whole menu~整本菜单", body: "Hai ngày tại quán, có cả ảnh không gian.~Two days on location, interiors included.~店内拍摄两天，包含空间照片。", price: "" }, { name: "Theo mùa~By season~按季节", body: "Bốn lần một năm, mỗi mùa một bộ ảnh mới.~Four visits a year, a fresh set each season.~一年四次，每季一组新照片。", price: "" }] }],
      ["projects", "rows", { title: "Bộ ảnh~Series~系列作品" }],
      ["contact", "split"], ["footer", "simple"],
    ],
  },
  {
    id: "vuon-thuoc", job: "y-te", style: "tinh-lang", face: "lan",
    name: "Vườn thuốc~The herb garden~药草园",
    hint: "Dược sĩ, điều dưỡng, người làm nghề chăm sóc~For pharmacists, nurses and carers~适合药师、护士与护理人员",
    owner: ["Phạm Ngọc Lan", "Dược sĩ~Pharmacist~药剂师", "Tôi giải thích đơn thuốc bằng lời dễ hiểu, và trồng những cây mà bà tôi từng dùng.~I explain prescriptions in plain words, and grow the herbs my grandmother used.~我用浅显的话解释处方，也种下外婆用过的草药。", "Huế~Hue~顺化"],
    works: [
      ["Sổ tay cây thuốc~Herb handbook~草药手册", "Ba mươi cây quen thuộc, kèm lưu ý khi dùng.~Thirty familiar plants, with notes on safe use.~三十种常见草药，附使用注意事项。"],
      ["Tủ thuốc gia đình~The family medicine shelf~家庭药箱", "Hướng dẫn sắp xếp và kiểm tra hạn dùng.~How to arrange it and check the dates.~教你整理并检查有效期。"],
      ["Trà chiều thứ Tư~Wednesday tea~周三下午茶", "Buổi hỏi đáp miễn phí cho người lớn tuổi.~A free question hour for older people.~为长者举办的免费问答会。"],
      ["Vườn ươm~The nursery~育苗园", "Trồng thử các cây thuốc dễ chăm trong thành phố.~Trialling herbs that are easy to grow in the city.~试种适合城市的草药。"],
    ],
    skills: ["Tư vấn dùng thuốc~Medication advice~用药咨询", "Dược lâm sàng~Clinical pharmacy~临床药学", "Lắng nghe~Listening~倾听", "Cây thuốc~Medicinal plants~药用植物"],
    path: [
      ["Bệnh viện Sông Xanh~Song Xanh Hospital~青河医院", "Dược sĩ lâm sàng~Clinical pharmacist~临床药师", "Rà đơn thuốc cùng bác sĩ và dặn dò người bệnh.~Reviewed prescriptions with doctors and advised patients.~与医生核对处方并指导患者。"],
      ["Nhà thuốc Góc Phố~Corner Pharmacy~街角药房", "Dược sĩ~Pharmacist~药剂师", "Tư vấn cho khoảng bốn mươi người mỗi ngày.~Advised around forty people a day.~每天为约四十人提供咨询。"],
    ],
    certificates: [["Chứng chỉ hành nghề dược~Pharmacy licence~药师执业证书", "Sở Y tế~Department of Health~卫生厅"], ["Dược lâm sàng nâng cao~Advanced clinical pharmacy~高级临床药学", "Trường Y Dược~School of Medicine and Pharmacy~医药学院"], ["Sơ cấp cứu~First aid~急救", "Hội Chữ thập đỏ~Red Cross~红十字会"]],
    articles: [["Đọc nhãn thuốc trong một phút~Read a medicine label in a minute~一分钟读懂药品标签", "Bốn dòng cần xem trước khi uống.~Four lines to check before you take it.~服药前要看的四行字。", "Sổ tay sức khoẻ~Health notes~健康手册"], ["Khi nào không nên dùng thuốc nam~When not to use herbs~何时不宜用草药", "Những trường hợp phải hỏi dược sĩ trước.~Times to ask a pharmacist first.~这些情况要先问药师。", "Sổ tay sức khoẻ~Health notes~健康手册"], ["Uống thuốc đúng giờ~Taking medicine on time~按时服药", "Mẹo nhỏ cho người hay quên.~Small tricks for the forgetful.~给健忘者的小窍门。", "Bản tin phường~Local bulletin~社区简报"]],
    blocks: [
      ["menu", "bar"], ["hero", "split", { image: "@0" }],
      ["intro", "facts", { title: "Tôi giúp được gì~How I can help~我能帮什么" }, { items: [{ label: "Chuyên môn~Field~专长", value: "Dược lâm sàng~Clinical pharmacy~临床药学" }, { label: "Gặp trực tiếp~In person~当面咨询", value: "Chiều thứ Tư~Wednesday afternoons~周三下午" }, { label: "Ngôn ngữ~Languages~语言", value: "Việt, Anh~Vietnamese, English~越南语、英语" }] }],
      ["projects", "grid", { title: "Việc tôi đang làm~What I am working on~我正在做的事" }],
      ["experience", "timeline"], ["certificates", "list"],
      ["articles", "cards", { title: "Bài viết cho người bệnh~Notes for patients~写给患者的文章" }],
      ["faq", "columns", {}, { items: [{ q: "Tôi mang đơn thuốc cũ tới hỏi được không?~Can I bring an old prescription?~可以带旧处方来问吗？", a: "Được. Bạn mang cả vỉ thuốc đang dùng thì càng tốt.~Yes. Bring the packs you are taking too, if you can.~可以，最好把正在吃的药也带来。" }, { q: "Tư vấn có mất phí không?~Is advice free?~咨询收费吗？", a: "Không. Chiều thứ Tư tôi ngồi ở vườn, ai cũng ghé được.~Yes. I am in the garden on Wednesday afternoons and anyone can drop by.~不收费。周三下午我都在园子里，欢迎来访。" }] }],
      ["contact", "card"], ["footer", "columns"],
    ],
  },
  {
    id: "xuong-gom", job: "thu-cong", style: "son-mai", face: "toan",
    theme: { bg: "#170b09", text: "#f7e6c4", accent: "#e3a944" },
    name: "Xưởng gốm đêm~The night pottery~夜色陶坊",
    hint: "Nghệ nhân, thợ thủ công, xưởng nhỏ~For makers, craftspeople and small studios~适合手艺人与小作坊",
    owner: ["Nguyễn Văn Toàn", "Nghệ nhân gốm~Potter~陶艺师", "Bốn mươi năm ngồi trước bàn xoay, tôi vẫn chờ mẻ lò mở ra như lần đầu.~Forty years at the wheel, and I still wait for each kiln to open as if it were the first.~四十年守着转盘，每次开窑我仍像第一次那样期待。", "Bát Tràng~Bat Trang~钵场"],
    works: [
      ["Bình đôi hạc~Twin crane vase~双鹤瓶", "Men đen, khảm vỏ trứng, vẽ vàng.~Black glaze, eggshell inlay, gold line.~黑釉、蛋壳镶嵌、描金。"],
      ["Bộ chén lồng~Nested bowls~套碗", "Năm chiếc xếp gọn trong lòng nhau.~Five bowls that rest inside one another.~五只碗层层相套。"],
      ["Lúc đất còn ướt~While the clay is wet~泥还湿的时候", "Dáng gốm chỉ có vài phút để thành hình.~A form has only minutes to find itself.~器形只有几分钟成形。"],
      ["Đĩa sen cá~Lotus and carp plate~莲鲤盘", "Vẽ tay, mỗi chiếc một khác.~Painted by hand, no two alike.~手绘，每件都不同。"],
    ],
    skills: ["Chuốt tay~Hand throwing~手工拉坯", "Pha men~Glaze making~调釉", "Vẽ vàng~Gilding~描金", "Đốt lò củi~Wood firing~柴烧"],
    path: [
      ["Xưởng gốm Toàn~Toan Pottery~阿全陶坊", "Chủ xưởng~Owner~坊主", "Làm đồ đặt riêng và dạy nghề cho người trẻ.~Commissions, and teaching the craft to young people.~接受定制，并教年轻人手艺。"],
      ["Lò gốm của cha~My father's kiln~父亲的窑", "Thợ học việc~Apprentice~学徒", "Nhào đất ba năm rồi mới được chạm vào bàn xoay.~Three years of kneading before I touched the wheel.~揉泥三年才碰到转盘。"],
    ],
    blocks: [
      ["menu", "center"], ["hero", "cover", { image: "@0" }],
      ["quote", "words", {}, { quote: "Đất nhớ hết mọi lần tay mình vội.~Clay remembers every time your hands were in a hurry.~泥土记得你每一次的匆忙。", name: "" }],
      ["gallery", "framed", { title: "Mẻ lò gần đây~From the last firing~最近一窑" }, { images: ["@1", "@2", "@4"] }],
      ["process", "film", { title: "Từ đất tới lửa~From clay to fire~从泥到火" }, { items: [{ image: "@3", name: "Chuốt~Throwing~拉坯", body: "Lấy dáng khi đất còn mềm.~Finding the form while the clay is soft.~趁泥软时定形。" }, { image: "@4", name: "Vẽ~Painting~绘制", body: "Lên hoa văn bằng bút lông.~Laying the pattern with a brush.~用毛笔绘上纹样。" }, { image: "@0", name: "Nung~Firing~烧制", body: "Ba ngày canh lửa không rời.~Three days watching the fire.~守火三天，寸步不离。" }] }],
      ["experience", "split", { title: "Đời thợ~A life at the wheel~匠人生涯" }],
      ["services", "columns", { title: "Đặt làm và học nghề~Commissions and classes~定制与学艺" }, { items: [{ name: "Đặt riêng~Commission~定制", body: "Bình, chén, đĩa theo ý bạn, xong trong sáu tuần.~Vases, bowls and plates to your idea, in six weeks.~按你的想法做瓶、碗、盘，六周完成。", price: "" }, { name: "Lớp cuối tuần~Weekend class~周末班", body: "Sáu người một lớp, đất và men có sẵn.~Six people a class, clay and glaze included.~每班六人，提供泥料和釉料。", price: "" }, { name: "Sửa gốm cũ~Mending~修复旧陶", body: "Gắn lại vết vỡ bằng vàng.~Broken pieces rejoined with gold.~以金缮修补裂痕。", price: "" }] }],
      ["contact", "center"], ["footer", "big"],
    ],
  },
  {
    id: "phi-hanh-doan", job: "lam-game", style: "rung-dem", face: "vy",
    theme: { bg: "#0f1a2c", text: "#f3ecd8", accent: "#ffb657" },
    name: "Phi hành đoàn~The airship crew~飞艇船员",
    hint: "Hoạ sĩ game, thiết kế thế giới~For game artists and world builders~适合游戏美术与世界设计师",
    owner: ["Đỗ Hà Vy", "Hoạ sĩ ý tưởng game~Game concept artist~游戏概念设计师", "Tôi vẽ những thế giới mà người chơi muốn ở lại thêm một lúc.~I draw worlds that players want to linger in.~我画让玩家想多留一会儿的世界。", "TP. Hồ Chí Minh~Ho Chi Minh City~胡志明市"],
    works: [
      ["Thuyền trưởng Hoả~Captain Hoa~火船长", "Nhân vật chính, từ ký hoạ tới bản cuối.~The lead character, from sketch to final.~主角设计，从草图到定稿。"],
      ["Thần rừng ngủ quên~The sleeping guardian~沉睡的守护者", "Trùm hiền, chỉ thức dậy khi rừng bị đốt.~A gentle boss who wakes only when the forest burns.~温和的首领，只有森林着火时才醒来。"],
      ["Làng nấm~Mushroom village~蘑菇村", "Khu nghỉ chân đầu tiên của người chơi.~The player's first safe haven.~玩家的第一个落脚处。"],
      ["Bọ đèn~Lantern beetle~提灯甲虫", "Bạn đồng hành soi đường trong hang tối.~A companion who lights the way through caves.~在黑暗洞穴中照路的伙伴。"],
    ],
    skills: ["Vẽ ý tưởng~Concept art~概念设计", "Thiết kế nhân vật~Character design~角色设计", "Bối cảnh~Environments~场景", "Photoshop", "Blender"],
    path: [
      ["Xưởng game Đom Đóm~Firefly Games~萤火虫游戏", "Hoạ sĩ ý tưởng chính~Lead concept artist~首席概念设计师", "Đặt phong cách hình ảnh cho Phi Hành Đoàn.~Set the visual style for The Airship Crew.~为《飞艇船员》确立视觉风格。"],
      ["Studio Lá~Leaf Studio~叶子工作室", "Hoạ sĩ 2D~2D artist~2D 美术", "Vẽ bối cảnh cho ba trò chơi điện thoại.~Painted environments for three mobile games.~为三款手机游戏绘制场景。"],
    ],
    blocks: [
      ["menu", "bar"], ["hero", "cover", { image: "@0" }],
      ["games", "flow", {}, { items: [{ name: "Phi Hành Đoàn~The Airship Crew~飞艇船员", image: "@4", role: "Vẽ ý tưởng chính~Lead concept art~首席概念设计", platform: "PC", year: "2026", url: "" }, { name: "Thần Rừng~Forest Guardian~森林守护者", image: "@2", role: "Trùm và bối cảnh~Bosses and environments~首领与场景", platform: "PC", year: "2025", url: "" }, { name: "Làng Nấm~Mushroom Village~蘑菇村", image: "@3", role: "Thiết kế thế giới~World design~世界设计", platform: "Điện thoại~Mobile~手机", year: "2024", url: "" }] }],
      ["character", "sheet", {}, { title: "Thuyền trưởng Hoả~Captain Hoa~火船长", role: "Nhân vật chính~Lead character~主角", body: "Mười bảy tuổi, lái con tàu của bà để lại. Áo choàng đỏ để cả đoàn luôn nhìn thấy cô giữa mây.~Seventeen, flying the ship her grandmother left her. The red cloak keeps her visible to the crew through any cloud.~十七岁，驾驶外婆留下的飞艇。红斗篷让船员在云中也能看见她。", items: [{ image: "@1", name: "Bên bánh lái~At the wheel~掌舵" }, { image: "@4", name: "Bọ đèn~Lantern beetle~提灯甲虫" }, { image: "@2", name: "Gặp thần rừng~Meeting the guardian~遇见守护者" }] }],
      ["gallery", "coverflow", { title: "Thế giới~The world~世界" }, { images: ["@3", "@2", "@0", "@1", "@4"] }],
      ["experience", "draw"],
      ["testimonials", "single", {}, { items: [{ quote: "Vy vẽ một cái cây mà cả nhóm biết ngay luật chơi của khu rừng đó.~Vy draws one tree and the whole team understands the rules of that forest.~Vy 画一棵树，全组就明白那片森林的规则。", name: "Trần Khải", role: "Giám đốc sáng tạo~Creative director~创意总监" }] }],
      ["contact", "lines"], ["footer", "big"],
    ],
  },
  {
    id: "lop-tren-cay", job: "giao-vien", style: "hoat-hinh", face: "nam",
    theme: { bg: "#bfe7ff", text: "#12324a", accent: "#d8431f" },
    name: "Lớp học trên cây~The treehouse classroom~树屋课堂",
    hint: "Giáo viên, người dạy trẻ nhỏ~For teachers of young children~适合教小朋友的老师",
    owner: ["Võ Hoàng Nam", "Giáo viên tiểu học~Primary school teacher~小学老师", "Lớp tôi học bằng tay, bằng chân, và đôi khi bằng cả một con diều.~My class learns with their hands, their feet, and sometimes a kite.~我的班级用手、用脚学习，有时还用一只风筝。", "Nha Trang~Nha Trang~芽庄"],
    works: [
      ["Con tàu bìa cứng~The cardboard ship~纸板船", "Cả lớp đo, cắt và ghép một con tàu đủ chỗ cho bốn bạn.~The class measured, cut and built a ship for four.~全班测量、剪裁，拼出能坐四人的船。"],
      ["Thám tử côn trùng~Insect detectives~昆虫侦探", "Một tiết khoa học ngoài sân trường.~A science lesson out in the yard.~在操场上的科学课。"],
      ["Bảo tàng một ngày~Museum for a day~一日博物馆", "Tranh của các bạn treo kín lối đi.~The children's paintings filled the corridor.~孩子们的画挂满走廊。"],
      ["Vở kịch mặt trời~The sun play~太阳剧", "Học kể chuyện bằng cách diễn lại.~Learning to tell stories by acting them out.~通过表演学习讲故事。"],
    ],
    skills: ["Dạy qua dự án~Project-based teaching~项目式教学", "Kể chuyện~Storytelling~讲故事", "Quản lý lớp~Classroom care~课堂管理", "Làm đồ dùng~Making materials~制作教具"],
    path: [
      ["Trường tiểu học Vườn Cây~Tree Garden Primary~树园小学", "Giáo viên chủ nhiệm lớp 3~Year 3 teacher~三年级班主任", "Ba mươi hai bạn nhỏ, mỗi tháng một dự án chung.~Thirty-two children, one shared project each month.~三十二个孩子，每月一个共同项目。"],
      ["Thư viện thiếu nhi~Children's library~儿童图书馆", "Tình nguyện viên~Volunteer~志愿者", "Đọc truyện sáng Chủ nhật.~Sunday morning story time.~周日早晨讲故事。"],
    ],
    blocks: [
      ["menu", "pill"], ["hero", "cover", { image: "@0" }],
      ["intro", "photo", { title: "Chào các bạn nhỏ và ba mẹ~Hello, children and parents~小朋友和家长们好" }],
      ["projects", "masonry", { title: "Lớp mình đã làm~What we made~我们班做过的事" }],
      ["services", "grid", { title: "Lớp đang mở~Open classes~正在开放的课程" }, { items: [{ name: "Toán qua trò chơi~Maths through games~游戏学数学", body: "Lớp 2 và 3, chiều thứ Hai.~Years 2 and 3, Monday afternoons.~二、三年级，周一下午。", price: "" }, { name: "Vẽ và kể chuyện~Drawing and stories~画画与讲故事", body: "Lớp 1 đến 5, sáng thứ Bảy.~Years 1 to 5, Saturday mornings.~一至五年级，周六上午。", price: "" }, { name: "Khám phá sân trường~Yard explorers~校园探索", body: "Nhớ mang mũ và bình nước.~Bring a hat and a water bottle.~请带帽子和水壶。", price: "" }] }],
      ["testimonials", "bubbles", { title: "Ba mẹ nhắn lại~Notes from parents~家长留言" }, { items: [{ quote: "Con về nhà đòi đo cả cái bàn ăn.~She came home and insisted on measuring the dining table.~孩子回家非要量餐桌。", name: "Mẹ bé Na~Na's mum~小娜妈妈", role: "" }, { quote: "Lần đầu con tự đọc hết một cuốn truyện.~He finished a whole storybook on his own for the first time.~他第一次自己读完一本故事书。", name: "Ba bé Bin~Bin's dad~小斌爸爸", role: "" }, { quote: "Thầy nhớ tên từng con kiến của lớp.~He remembers the name of every ant in the class.~老师记得班里每只蚂蚁的名字。", name: "Bé Su~Su, aged 8~小苏", role: "" }] }],
      ["faq", "accordion", {}, { items: [{ q: "Một lớp có bao nhiêu bạn?~How big are the classes?~一班有多少人？", a: "Lớp ngoài giờ tối đa mười hai bạn.~After-school classes take up to twelve children.~课后班最多十二人。" }, { q: "Con nhút nhát thì sao?~What if my child is shy?~孩子害羞怎么办？", a: "Bạn ấy được ngồi xem trước, muốn tham gia lúc nào cũng được.~They can watch first and join in whenever they like.~可以先旁观，想参加时随时加入。" }] }],
      ["contact", "magnet"], ["footer", "big"],
    ],
  },
  {
    id: "nha-ben-song", job: "kien-truc", style: "ban-ve", face: "hanh",
    theme: { bg: "#14346b", text: "#eef4fd", accent: "#ffd166" },
    name: "Nhà bên sông~House by the river~河边的房子",
    hint: "Kiến trúc sư, thiết kế nội thất~For architects and interior designers~适合建筑师与室内设计师",
    owner: ["Bùi Mỹ Hạnh", "Kiến trúc sư~Architect~建筑师", "Tôi vẽ nhà quanh cái cây đã có sẵn trên đất, không phải ngược lại.~I draw houses around the tree already on the land, not the other way round.~我围绕地上原有的树来设计房子，而不是相反。", "Cần Thơ~Can Tho~芹苴"],
    works: [
      ["Nhà ống ôm cây~Tube house with a tree~抱树的筒子楼", "Cây lớn lên giữa giếng trời, ba tầng đều có bóng mát.~A tree rises through the light well and shades all three floors.~树从天井长起，三层楼都有树荫。"],
      ["Nhà cộng đồng tre~Bamboo pavilion~竹构社区馆", "Dựng bởi mười hai người trong làng, xong trong bốn tuần.~Raised by twelve villagers in four weeks.~由十二位村民在四周内建成。"],
      ["Thư viện xoắn~Spiral library~螺旋图书馆", "Đi lên một vòng là hết một kệ sách.~One turn of the stair, one shelf of books.~绕一圈，就走过一架书。"],
      ["Vườn trên mái~Rooftop garden~屋顶花园", "Trả lại cho khu phố khoảng xanh đã mất.~Giving a lost patch of green back to the quarter.~把失去的绿意还给街区。"],
    ],
    skills: ["Thiết kế nhà ở~Housing~住宅设计", "Kết cấu tre~Bamboo structures~竹结构", "Thông gió tự nhiên~Natural ventilation~自然通风", "Revit", "SketchUp"],
    path: [
      ["Xưởng Mái Hiên~Veranda Studio~屋檐工作室", "Kiến trúc sư chủ trì~Principal architect~主持建筑师", "Nhà ở nhỏ và công trình cộng đồng miền sông nước.~Small houses and community buildings in the delta.~三角洲地区的小住宅与社区建筑。"],
      ["Công ty Kiến trúc Gió~Wind Architects~风建筑事务所", "Kiến trúc sư~Architect~建筑师", "Phụ trách hồ sơ thi công của chín công trình.~Construction drawings for nine projects.~负责九个项目的施工图。"],
    ],
    blocks: [
      ["menu", "bar"], ["hero", "cover", { image: "@0" }],
      ["projects", "feature", { title: "Công trình~Projects~作品" }],
      ["process", "scrub", { title: "Một ngôi nhà lớn lên~How a house grows~房子如何长成" }, { items: [{ image: "@1", name: "Tìm cây~Find the tree~找到树", body: "Đo bóng râm suốt một ngày.~We measure its shade for a whole day.~用一整天测量树荫。" }, { image: "@3", name: "Tìm lối đi~Find the path~找到动线", body: "Vẽ cách người trong nhà gặp nhau.~We draw how the family will meet.~画出家人如何相遇。" }, { image: "@0", name: "Dựng nhà~Build~建造", body: "Vật liệu lấy trong vòng ba mươi cây số.~Materials come from within thirty kilometres.~材料取自三十公里以内。" }] }],
      ["casestudy", "steps", {}, { title: "Nhà bên sông~House by the river~河边的房子", image: "@0", problem: "Nước lên mỗi năm một lần, nhà cũ phải dọn đồ lên gác.~The river rose every year and the family had to carry everything upstairs.~每年涨水，一家人都要把东西搬上楼。", solution: "Nâng sàn trên cột, để nước đi qua bên dưới, thuyền buộc ngay cầu thang.~We lifted the floor on stilts so water passes beneath, with a boat tied to the stairs.~用立柱抬高地板，让水从下面流过，船就系在楼梯旁。", result: "Mùa nước nổi giờ là mùa cả nhà ngồi câu cá.~Flood season is now fishing season.~涨水季如今成了全家钓鱼的季节。" }],
      ["awards", "years", {}, { items: [{ name: "Nhà nhỏ của năm~Small house of the year~年度小住宅", by: "Hội Kiến trúc trẻ~Young Architects' Society~青年建筑师协会", year: "2026" }, { name: "Công trình vì cộng đồng~Community building prize~社区建筑奖", by: "Quỹ Tre Xanh~Green Bamboo Fund~绿竹基金", year: "2024" }] }],
      ["contact", "split"], ["footer", "columns"],
    ],
  },
  {
    id: "san-khau", job: "am-nhac", style: "ap-phich", face: "quan",
    theme: { bg: "#f7ecd2", text: "#14213d", accent: "#dc3a24" },
    name: "Sân khấu nhỏ~The small stage~小舞台",
    hint: "Nhạc sĩ, ca sĩ, ban nhạc~For musicians, singers and bands~适合音乐人、歌手与乐队",
    owner: ["Hoàng Anh Quân", "Nhạc sĩ và tay đàn~Songwriter and guitarist~词曲作者、吉他手", "Tôi viết nhạc cho những căn phòng dưới một trăm ghế.~I write songs for rooms with fewer than a hundred seats.~我为不到一百个座位的小场地写歌。", "Đà Lạt~Da Lat~大叻"],
    works: [
      ["Kèn và chim~Trumpet and birds~小号与鸟", "Đĩa đơn, thu trực tiếp trong một buổi chiều.~A single recorded live in one afternoon.~单曲，一个下午现场录成。"],
      ["Cầu thang lên trăng~Stairs to the moon~通往月亮的阶梯", "Album dương cầm chín bài.~A nine-track piano album.~收录九首的钢琴专辑。"],
      ["Đêm cuối tháng~End of the month~月末之夜", "Chuỗi đêm nhạc tại quán nhỏ.~A run of nights in small cafés.~在小咖啡馆举办的系列演出。"],
      ["Mặt trời ba mươi ba vòng~Thirty-three turns of the sun~三十三转的太阳", "Tuyển tập phát hành trên đĩa than.~A collection pressed on vinyl.~以黑胶发行的精选集。"],
    ],
    skills: ["Sáng tác~Songwriting~作曲", "Guitar~Guitar~吉他", "Hoà âm~Arrangement~编曲", "Thu âm~Recording~录音"],
    path: [
      ["Ban nhạc Hiên Nhà~The Porch Band~门廊乐队", "Sáng tác, guitar~Songwriter, guitar~词曲、吉他", "Bốn người, hai album, rất nhiều chuyến xe đêm.~Four people, two albums, a great many night buses.~四个人、两张专辑、无数趟夜车。"],
      ["Phòng thu Gác Mái~Attic Studio~阁楼录音棚", "Nhà sản xuất~Producer~制作人", "Thu âm cho các ban nhạc mới.~Recorded new bands.~为新乐队录音。"],
    ],
    blocks: [
      ["menu", "pill"], ["hero", "split", { image: "@0" }],
      ["divider", "ticker", { title: "Nhạc sống mỗi tối thứ Sáu~Live music every Friday night~每周五晚现场演出" }],
      ["projects", "stack", { title: "Đĩa đã phát hành~Releases~已发行作品" }],
      ["table", "simple", { title: "Lịch diễn~Tour dates~演出日程" }, { head: "Ngày | Nơi diễn | Thành phố~Date | Venue | City~日期 | 场地 | 城市", rows: ["09.01 | Quán Gác Mái | Đà Lạt~09.01 | The Attic | Da Lat~09.01 | 阁楼咖啡 | 大叻", "16.01 | Nhà hát Hẻm | TP. Hồ Chí Minh~16.01 | Alley Theatre | Ho Chi Minh City~16.01 | 小巷剧场 | 胡志明市", "30.01 | Sân Sau | Hà Nội~30.01 | The Backyard | Hanoi~30.01 | 后院 | 河内"] }],
      ["quote", "words", {}, { quote: "Hát nhỏ thôi, để người ở hàng cuối nghiêng người lại gần.~Sing softly, so the back row leans in.~轻轻地唱，让最后一排的人也倾身靠近。", name: "" }],
      ["gallery", "swipe", { title: "Tranh bìa~Cover art~封面" }, { images: PICTURES }],
      ["social", "roll"], ["contact", "magnet"], ["footer", "big"],
    ],
  },
  {
    id: "so-thuc-vat", job: "hoat-hinh", style: "phac-thao", face: "mai",
    name: "Sổ tay thực vật~The botanical sketchbook~植物速写本",
    hint: "Hoạ sĩ minh hoạ, vẽ thiên nhiên~For illustrators who draw nature~适合描绘自然的插画师",
    owner: ["Tạ Thanh Mai", "Hoạ sĩ minh hoạ~Illustrator~插画师", "Tôi mang sổ vào rừng, ngồi yên tới khi con chim quên mất tôi.~I take a sketchbook into the forest and sit still until the bird forgets me.~我带着速写本走进森林，静坐到鸟儿忘记我的存在。", "Sa Pa~Sa Pa~沙巴"],
    works: [
      ["Bói cá~Kingfisher~翠鸟", "Một buổi sáng, sáu màu, hai trang giấy.~One morning, six colours, two pages.~一个早晨、六种颜色、两页纸。"],
      ["Thân cây đổ~The fallen log~倒木", "Khu vườn nhỏ mọc trên một thân cây mục.~A small garden growing on a rotting trunk.~朽木上长出的小花园。"],
      ["Con dốc cũ~The old lane~老坡道", "Ký hoạ nhanh bằng mực, không tẩy.~Quick ink, no erasing.~墨线速写，不涂改。"],
      ["Cáo ngủ~Sleeping fox~睡着的狐狸", "Tranh cho sách thiếu nhi về mùa đông.~For a children's book about winter.~为冬日童书所作的插图。"],
    ],
    skills: ["Màu nước~Watercolour~水彩", "Mực và chì~Ink and pencil~墨与铅笔", "Minh hoạ sách~Book illustration~书籍插画", "Vẽ thực địa~Field sketching~野外写生"],
    path: [
      ["Nhà xuất bản Lá Non~Young Leaf Press~嫩叶出版社", "Hoạ sĩ minh hoạ~Illustrator~插画师", "Bảy cuốn sách thiếu nhi về rừng và biển.~Seven children's books on forest and sea.~七本关于森林与海洋的童书。"],
      ["Vườn quốc gia~National park~国家公园", "Hoạ sĩ lưu trú~Artist in residence~驻地艺术家", "Vẽ bảng giới thiệu cây cho đường mòn.~Drew plant boards for the walking trail.~为步道绘制植物介绍牌。"],
    ],
    blocks: [
      ["menu", "center"], ["hero", "split", { image: "@0" }],
      ["gallery", "mosaic", { title: "Trang sổ~From the sketchbook~速写页" }, { images: ["@4", "@1", "@2", "@3", "@0"] }],
      ["moodboard", "swatches", { title: "Màu tôi mang theo~The colours I carry~随身的颜色" }, { images: ["@1", "@2", "@4"], colors: ["#1f6f94", "#e08a3c", "#6d7f3a", "#8a7f6d", "#c25b6a"] }],
      ["process", "final", { title: "Một bức tranh ra đời~How a picture is made~一幅画的诞生" }, { items: [{ image: "@3", name: "Ngồi yên~Sit still~静坐", body: "Nhìn mười phút rồi mới vẽ.~Ten minutes of looking first.~先看十分钟再动笔。" }, { image: "@2", name: "Lên nét~Line~勾线", body: "Bút mực, một lần là xong.~Pen, one pass.~钢笔，一次完成。" }, { image: "@1", name: "Lên màu~Colour~上色", body: "Từ nhạt tới đậm, chừa giấy trắng.~Light to dark, leaving white paper.~由浅入深，留出白纸。" }] }],
      ["experience", "cards"],
      ["services", "columns", { title: "Nhận vẽ~Commissions~约稿" }, { items: [{ name: "Minh hoạ sách~Books~书籍插画", body: "Trọn cuốn hoặc từng trang.~A whole book or single pages.~整本或单页。", price: "" }, { name: "Tranh cây cối~Botanical plates~植物图谱", body: "Vẽ từ mẫu thật, có chú thích.~Drawn from life, with notes.~对照实物绘制并附注。", price: "" }, { name: "Lớp vẽ ngoài trời~Outdoor class~户外写生课", body: "Tám người, một buổi sáng trong rừng.~Eight people, one morning in the woods.~八人小组，林中一个上午。", price: "" }] }],
      ["contact", "card"], ["footer", "simple"],
    ],
  },
  {
    id: "ga-mua-he", job: "nhiep-anh", style: "phong-tranh", face: "duy",
    theme: { bg: "#ffffff", text: "#12303f", accent: "#0b6fa4" },
    name: "Ga tàu mùa hè~Summer station~夏日车站",
    hint: "Quay phim, dựng phim, làm phim ngắn~For cinematographers and short-film makers~适合摄影师与短片创作者",
    owner: ["Phan Đức Duy", "Quay phim~Cinematographer~电影摄影师", "Tôi đợi ánh sáng nhiều hơn là bấm máy.~I spend more time waiting for light than rolling.~我等光的时间，比开机的时间更长。", "Quy Nhơn~Quy Nhon~归仁"],
    works: [
      ["Chạy về phía biển~Running to the sea~奔向大海", "Phim ngắn, tám phút, quay trong hai buổi chiều.~An eight-minute short, shot over two evenings.~八分钟短片，两个傍晚拍成。"],
      ["Người sửa radio~The radio mender~修收音机的人", "Phim tài liệu về một cửa hiệu sắp đóng.~A documentary about a shop about to close.~关于一家即将关门的小店的纪录片。"],
      ["Chuyến tàu đêm~Night train~夜行列车", "MV, toàn bộ quay qua kính tàu.~A music video shot entirely through a train window.~全片透过车窗拍摄的音乐短片。"],
      ["Con diều~The kite~风筝", "Phim quảng cáo không lời.~A commercial with no words.~一支没有台词的广告片。"],
    ],
    skills: ["Quay phim~Cinematography~摄影", "Ánh sáng~Lighting~灯光", "Dựng phim~Editing~剪辑", "Chỉnh màu~Colour grading~调色"],
    path: [
      ["Hãng phim Mặt Nước~Still Water Films~水面影业", "Đạo diễn hình ảnh~Director of photography~摄影指导", "Bốn phim ngắn và một phim tài liệu dài.~Four shorts and one feature documentary.~四部短片与一部纪录长片。"],
      ["Tự do~Freelance~自由职业", "Quay phim~Camera operator~摄影师", "MV, quảng cáo, phim cưới.~Music videos, commercials, weddings.~音乐短片、广告、婚礼影片。"],
    ],
    blocks: [
      ["menu", "bar"], ["hero", "cover", { image: "@0" }],
      ["storyboard", "play", { title: "Vài khung hình~A few frames~几帧画面" }, { items: [{ image: "@1", body: "Hai đứa trẻ thi nhau chạy trước khi trời tối.~Two friends race the last of the light.~两个孩子赶在天黑前奔跑。" }, { image: "@4", body: "Con diều đứt dây, cánh đồng im lặng.~The kite breaks free and the field goes quiet.~风筝断了线，田野安静下来。" }, { image: "@3", body: "Nhiều năm sau, thành phố trôi qua ô cửa.~Years later, a city slides past the window.~多年以后，城市从窗外滑过。" }, { image: "@2", body: "Tiếng radio cũ vẫn còn nguyên giọng nói ấy.~The old radio still holds that voice.~旧收音机里还留着那个声音。" }] }],
      ["projects", "alternating", { title: "Phim~Films~影片" }],
      ["quote", "side", {}, { quote: "Cảnh đẹp nhất thường tới sau khi đạo diễn đã nói xong.~The best shot often comes just after the director calls cut.~最美的画面，往往在喊停之后出现。", name: "" }],
      ["experience", "table"],
      ["logos", "marquee", { title: "Đã chiếu tại~Screened at~放映于" }, { items: ["Liên hoan phim Gió Biển~Sea Breeze Festival~海风电影节", "Tuần phim ngắn Miền Trung~Central Shorts Week~中部短片周", "Rạp Sân Thượng~Rooftop Cinema~屋顶影院", "Đêm phim sinh viên~Student Film Night~学生电影夜"].map((name) => ({ name, image: "", url: "" })) }],
      ["contact", "center"], ["footer", "big"],
    ],
  },
  {
    id: "phong-lab-bien", job: "nghien-cuu", style: "tinh-lang", face: "ngan",
    theme: { bg: "#e8f5f6", text: "#10343d", accent: "#0a6b7c" },
    name: "Phòng thí nghiệm biển~The sea lab~海洋实验室",
    hint: "Nhà nghiên cứu, giảng viên~For researchers and lecturers~适合研究人员与讲师",
    owner: ["Đinh Kim Ngân", "Nhà sinh học biển~Marine biologist~海洋生物学家", "Tôi đếm san hô con, và mỗi năm lại mong mình đếm không xuể.~I count baby corals, hoping each year to lose count.~我数小珊瑚，每年都盼着数不过来。", "Phú Quốc~Phu Quoc~富国岛"],
    works: [
      ["Đo rạn san hô~Measuring the reef~测量珊瑚礁", "Hai mươi điểm lặn, đo lại sáu tháng một lần.~Twenty dive sites, measured every six months.~二十个潜点，每半年复测一次。"],
      ["Ánh sáng trong đĩa~Light in a dish~培养皿里的光", "Theo dõi sinh vật phù du phát sáng.~Following plankton that glow.~观察发光的浮游生物。"],
      ["Con thuyền vịnh~The bay boat~海湾之船", "Trạm nghiên cứu nổi, dùng điện mặt trời.~A floating station running on solar power.~使用太阳能的浮动研究站。"],
      ["Vườn ươm san hô~Coral nursery~珊瑚苗圃", "Ghép san hô con lên giá, rồi đưa về rạn.~Young corals grow on frames, then go home to the reef.~幼珊瑚先在架上生长，再回到礁区。"],
    ],
    skills: ["Lặn khảo sát~Survey diving~科研潜水", "Phân tích dữ liệu~Data analysis~数据分析", "R", "Viết khoa học~Scientific writing~科学写作"],
    path: [
      ["Viện Biển Phương Nam~Southern Sea Institute~南方海洋研究所", "Nghiên cứu viên chính~Senior researcher~高级研究员", "Dẫn nhóm sáu người phục hồi rạn san hô.~Leads six people restoring the reef.~带领六人团队修复珊瑚礁。"],
      ["Đại học Sông Xanh~Song Xanh University~青河大学", "Giảng viên~Lecturer~讲师", "Dạy sinh thái biển cho sinh viên năm ba.~Taught marine ecology to third-year students.~为大三学生讲授海洋生态学。"],
    ],
    research: [["San hô con chịu nhiệt tới đâu~How much heat can young coral take~幼珊瑚能承受多高的温度", "So sánh ba loài san hô ở hai mức nhiệt trong mười tuần.~Three species compared at two temperatures over ten weeks.~比较三种珊瑚在两种温度下十周的变化。", "Tạp chí Sinh thái Biển~Journal of Sea Ecology~《海洋生态学报》"], ["Tiếng ồn tàu và đàn cá con~Boat noise and young fish~船只噪音与幼鱼", "Cá con quay về rạn chậm hơn ở nơi tàu chạy nhiều.~Young fish return to the reef more slowly where boats are busy.~船只繁忙处，幼鱼返回礁区更慢。", "Hội thảo Biển Xanh~Blue Sea Conference~蓝海研讨会"]],
    results: [["San hô con đã đưa về rạn~Young corals returned to the reef~放回礁区的幼珊瑚", "1240", "nhánh~branches~株"], ["Còn sống sau một năm~Alive after one year~一年后存活", "78", "%"], ["Học sinh tới thăm trạm~Pupils who visited~来访学生", "350", "bạn~children~名"]],
    blocks: [
      ["menu", "bar"], ["hero", "cover", { image: "@0" }],
      ["metrics", "grow", { title: "Ba năm vừa qua~The last three years~过去三年" }],
      ["research", "abstract", { title: "Công bố~Publications~发表论文" }],
      ["projects", "spotlight", { title: "Đang theo đuổi~Current work~正在进行" }],
      ["gallery", "strip", { title: "Nhật ký lặn~Dive log~潜水日志" }, { images: ["@4", "@1", "@3", "@2"] }],
      ["experience", "timeline"],
      ["education", "highlight", {}, { items: [{ name: "Đại học Biển Bắc~North Sea University~北海大学", degree: "Tiến sĩ Sinh học biển~PhD in Marine Biology~海洋生物学博士", time: "2018 - 2022", body: "Luận án về sức chịu nhiệt của san hô con.~Thesis on heat tolerance in young corals.~论文研究幼珊瑚的耐热性。" }, { name: "Đại học Sông Xanh~Song Xanh University~青河大学", degree: "Cử nhân Sinh học~BSc in Biology~生物学学士", time: "2012 - 2016", body: "" }] }],
      ["contact", "lines"], ["footer", "columns"],
    ],
  },
  {
    id: "tiem-xe", job: "ky-su", style: "ban-ve", face: "dat",
    theme: { bg: "#10305c", text: "#edf3fb", accent: "#ffa94d" },
    name: "Tiệm sửa xe~The motorbike workshop~摩托车工坊",
    hint: "Kỹ sư cơ khí, thợ máy, chế tạo~For engineers, mechanics and makers~适合机械工程师与技师",
    owner: ["Lý Quốc Đạt", "Kỹ sư cơ khí~Mechanical engineer~机械工程师", "Tháo ra để hiểu, lắp lại để người khác dùng được lâu hơn.~I take things apart to understand them, and put them back so they last longer.~拆开是为了理解，装回去是为了更耐用。", "Biên Hoà~Bien Hoa~边和"],
    works: [
      ["Hộp số nhẹ~Lighter gearbox~轻量变速箱", "Bớt được một phần tư trọng lượng, giữ nguyên độ bền.~A quarter lighter, just as strong.~减重四分之一，强度不变。"],
      ["Tua-bin nông trại~Farm turbine~农场风机", "Đủ điện bơm nước cho hai héc-ta.~Enough power to pump water for two hectares.~为两公顷农田供水。"],
      ["Cánh tay tưới cây~The watering arm~浇水机械臂", "Tưới đúng gốc, tiết kiệm nước.~Waters the root and wastes nothing.~精准浇根，节约用水。"],
      ["Chiếc xe của ông~Grandfather's motorbike~爷爷的摩托车", "Phục chế từ một khung xe rỉ.~Restored from a rusted frame.~从锈蚀车架修复而成。"],
    ],
    skills: ["SolidWorks", "CNC", "Hàn~Welding~焊接", "Đọc bản vẽ~Technical drawing~读图", "Bảo trì~Maintenance~维护"],
    path: [
      ["Nhà máy Cơ khí Đồng Tiến~Dong Tien Works~同进机械厂", "Kỹ sư thiết kế~Design engineer~设计工程师", "Thiết kế hộp số cho máy nông nghiệp.~Designed gearboxes for farm machines.~设计农机变速箱。"],
      ["Tiệm xe Đạt~Dat's Workshop~阿达车行", "Chủ tiệm~Owner~店主", "Phục chế xe cổ vào cuối tuần.~Restores classic bikes at weekends.~周末修复老式摩托。"],
      ["Xưởng thực hành~Training workshop~实训车间", "Thợ tập sự~Trainee~实习技工", "Học tiện, phay và kiên nhẫn.~Learned turning, milling and patience.~学会车、铣与耐心。"],
    ],
    certificates: [["Thiết kế 3D chuyên nghiệp~Professional 3D design~专业三维设计", "Trung tâm Kỹ thuật~Technical Centre~技术中心"], ["An toàn lao động~Workplace safety~安全生产", "Sở Lao động~Department of Labour~劳动厅"], ["Hàn bậc 4~Level 4 welding~四级焊工", "Trường nghề~Vocational school~职业学校"]],
    blocks: [
      ["menu", "bar"], ["hero", "cover", { image: "@0" }],
      ["projects", "feature", { title: "Máy đã làm~Machines I have built~做过的机器" }],
      ["beforeafter", "slider", { title: "Từ chi tiết tới cỗ máy~From parts to machine~从零件到整机" }, { before: "@1", after: "@4" }],
      ["skills", "bars"], ["experience", "draw"],
      ["certificates", "framed"],
      ["casestudy", "results", {}, { title: "Cánh tay tưới cây~The watering arm~浇水机械臂", image: "@3", problem: "Nhà vườn tưới tràn, nước mất đi nhiều hơn nước tới rễ.~The nursery flooded its beds and most of the water never reached a root.~苗圃漫灌，大部分水到不了根部。", solution: "Một cánh tay nhỏ chạy trên ray, dừng ở từng gốc trong hai giây.~A small arm on a rail pauses two seconds at each plant.~小机械臂沿轨道移动，每株停两秒。", result: "Lượng nước dùng giảm còn một nửa.~Water use fell by half.~用水量减少一半。" }],
      ["contact", "split"], ["footer", "simple"],
    ],
  },
  {
    id: "cho-noi", job: "marketing", style: "hoat-hinh", face: "thao",
    theme: { bg: "#ffdf8e", text: "#3a1b47", accent: "#c81f5c" },
    name: "Chợ nổi~The floating market~水上集市",
    hint: "Marketing, nội dung, thương hiệu nhỏ~For marketers and small brands~适合营销人与小品牌",
    owner: ["Mai Phương Thảo", "Marketing thương hiệu~Brand marketer~品牌营销", "Tôi rao hàng bằng câu chuyện, vì ở chợ nổi ai rao to cũng như nhau.~I sell with stories, because on a floating market everyone shouts equally loud.~我用故事叫卖，因为在水上集市，人人嗓门都一样大。", "Cần Thơ~Can Tho~芹苴"],
    works: [
      ["Kẹo dừa mới~New coconut candy~新椰子糖", "Đổi bao bì, giữ nguyên công thức của bà.~New packaging, grandmother's recipe.~换了包装，保留外婆的配方。"],
      ["Hội chợ đêm~Night fair~夜市节", "Ba đêm, bốn mươi quầy, một bài hát chung.~Three nights, forty stalls, one shared song.~三个夜晚、四十个摊位、一首共同的歌。"],
      ["Bánh dứa lên hình~Pineapple cake goes online~凤梨酥上镜", "Khách tự chụp, tiệm chỉ việc đăng lại.~Customers take the pictures, the shop shares them.~顾客拍照，小店转发。"],
      ["Diễu hành trái cây~Fruit parade~水果巡游", "Cả thị trấn làm xe hoa bằng giấy.~A whole town built floats out of paper.~全镇用纸做花车。"],
    ],
    skills: ["Kể chuyện thương hiệu~Brand storytelling~品牌故事", "Nội dung mạng xã hội~Social content~社交内容", "Tổ chức sự kiện~Events~活动策划", "Đo hiệu quả~Measuring results~效果评估"],
    path: [
      ["Nhà Rao Hàng~The Calling House~叫卖之家", "Trưởng nhóm chiến dịch~Campaign lead~活动负责人", "Làm thương hiệu cho nông sản miền Tây.~Branding for produce from the delta.~为湄公河农产品打造品牌。"],
      ["Báo Tuổi Xanh~Green Youth News~《青春报》", "Biên tập mạng xã hội~Social editor~社交编辑", "Viết và lên lịch bài mỗi ngày.~Wrote and planned posts every day.~每天撰写并安排内容。"],
    ],
    results: [["Đơn kẹo dừa tăng~Coconut candy orders up~椰子糖订单增长", "64", "%"], ["Khách tới hội chợ~Visitors to the fair~夜市访客", "9200", "lượt~visits~人次"], ["Ảnh khách tự chụp~Photos shared by customers~顾客分享的照片", "480", "tấm~photos~张"]],
    blocks: [
      ["menu", "pill"], ["hero", "cover", { image: "@0" }],
      ["metrics", "grow", { title: "Ba phiên chợ gần nhất~The last three campaigns~最近三场活动" }],
      ["projects", "drag", { title: "Chiến dịch~Campaigns~营销活动" }],
      ["casestudy", "story", {}, { title: "Kẹo dừa mới~New coconut candy~新椰子糖", image: "@1", problem: "Kẹo ngon nhưng trông giống mọi hộp kẹo khác ở bến xe.~Good candy that looked like every other box at the bus station.~糖很好吃，但看起来和车站其他糖盒一样。", solution: "In lên hộp câu chuyện của người nấu kẹo, mỗi hộp một đoạn, mua đủ sáu hộp mới đọc hết.~We printed the candy maker's story on the boxes, one chapter each. You need six to finish it.~把熬糖人的故事印在盒上，每盒一段，集齐六盒才能读完。", result: "Khách quay lại hỏi mua đoạn còn thiếu.~Customers came back asking for the chapter they were missing.~顾客回来寻找缺少的那一段。" }],
      ["testimonials", "rows", {}, { items: [{ quote: "Lần đầu tiên khách hỏi tên người nấu kẹo.~For the first time, customers asked who makes the candy.~第一次有顾客问起熬糖人的名字。", name: "Bà Sáu~Mrs Sau~六婆婆", role: "Lò kẹo dừa~Candy maker~椰子糖作坊" }, { quote: "Thảo hỏi nhiều hơn nói, nên làm đúng ý.~Thao asks more than she talks, and gets it right.~Thảo 问得比说得多，所以做得对。", name: "Anh Tín~Tin~阿信", role: "Tiệm bánh dứa~Pineapple bakery~凤梨酥店" }, { quote: "Ba đêm hội chợ, quầy nào cũng hết hàng.~Three nights and every stall sold out.~三晚夜市，摊摊售罄。", name: "Chị Hoà~Hoa~阿和", role: "Ban tổ chức~Organiser~主办方" }] }],
      ["services", "flip", {}, { items: [{ name: "Tìm giọng nói~Find your voice~找到声音", body: "Một tuần ngồi cùng bạn ở quầy.~A week beside you at the stall.~在摊位陪你一周。", price: "" }, { name: "Một chiến dịch~One campaign~一场活动", body: "Từ ý tưởng tới ngày mở bán.~From idea to launch day.~从创意到开售。", price: "" }, { name: "Đo và sửa~Measure and mend~评估与改进", body: "Bớt việc không ai xem.~Drop what nobody looks at.~去掉没人看的部分。", price: "" }] }],
      ["contact", "magnet"], ["footer", "big"],
    ],
  },
  {
    id: "thu-vien-trang", job: "bao-chi", style: "tap-chi", face: "phong",
    theme: { bg: "#131a33", text: "#f1ead8", accent: "#f2b65f" },
    name: "Thư viện trăng~The moonlit library~月光图书馆",
    hint: "Nhà văn, biên tập viên, người viết~For writers and editors~适合作家与编辑",
    owner: ["Đặng Tuấn Phong", "Nhà văn, biên tập viên~Writer and editor~作家、编辑", "Tôi viết về ban đêm, giờ mà ai cũng nói thật hơn một chút.~I write about the night, when everyone is a little more honest.~我书写夜晚，那时每个人都更诚实一点。", "Hà Nội~Hanoi~河内"],
    works: [
      ["Máy chữ bên cửa sổ~The typewriter by the window~窗边的打字机", "Tập truyện ngắn, mười hai đêm mất ngủ.~Short stories from twelve sleepless nights.~短篇集，十二个不眠之夜。"],
      ["Thư trên sông~Letters on the river~河上的信", "Tiểu thuyết về người đưa thư bằng thuyền.~A novel about a postman with a boat.~关于划船邮差的长篇小说。"],
      ["Những trang biết bay~Pages that fly~会飞的书页", "Tản văn cho người thôi đọc sách đã lâu.~Essays for people who stopped reading long ago.~写给久未读书之人的散文。"],
      ["Hiệu sách cuối ngõ~The bookshop at the end of the lane~巷尾书店", "Chuyện mười năm của một hiệu sách.~Ten years in the life of a bookshop.~一家书店的十年。"],
    ],
    skills: ["Viết truyện~Fiction~小说写作", "Biên tập~Editing~编辑", "Tản văn~Essays~散文", "Đọc bản thảo~Manuscript reading~审稿"],
    path: [
      ["Nhà xuất bản Đèn Dầu~Oil Lamp Press~油灯出版社", "Biên tập viên~Editor~编辑", "Theo mười chín bản thảo tới ngày in.~Saw nineteen manuscripts into print.~陪伴十九部书稿直至付印。"],
      ["Tạp chí Hẻm~The Alley Review~《小巷》杂志", "Người viết~Staff writer~撰稿人", "Mỗi số một chuyện của người lạ.~One stranger's story every issue.~每期写一个陌生人的故事。"],
    ],
    articles: [["Người giữ chìa khoá thư viện~The keeper of the library keys~图书馆的守钥人", "Ông thức trắng để ai cũng có chỗ đọc sách sau mười giờ đêm.~He stays up so that anyone can read after ten at night.~他彻夜不眠，让人们夜里十点后仍有书可读。", "Tạp chí Hẻm~The Alley Review~《小巷》杂志"], ["Viết thư tay lần cuối~The last handwritten letter~最后一封手写信", "Ta từng chờ một tờ giấy suốt hai tuần.~We once waited two weeks for a sheet of paper.~我们曾为一张纸等上两周。", "Báo Cuối Tuần~The Weekend Paper~《周末报》"], ["Mưa ở hiệu sách~Rain at the bookshop~书店里的雨", "Khách vào trú mưa, ở lại vì trang đầu tiên.~They came in from the rain and stayed for the first page.~客人进来躲雨，却因第一页留下。", "Tạp chí Hẻm~The Alley Review~《小巷》杂志"]],
    blocks: [
      ["menu", "center"], ["hero", "cover", { image: "@0" }],
      ["text", "light", { title: "" }, { body: "Có những cuốn sách chỉ mở ra vào ban đêm. Tôi đi tìm chúng, chép lại, rồi đặt lên bệ cửa cho người thức khuya tiếp theo.~Some books open only at night. I go looking for them, copy them down, and leave them on the sill for the next person who cannot sleep.~有些书只在夜里打开。我去寻找它们，抄写下来，放在窗台上，留给下一个熬夜的人。" }],
      ["projects", "follow", { title: "Sách~Books~著作" }],
      ["articles", "lead", { title: "Bài viết~Writing~文章" }],
      ["quote", "big", {}, { quote: "Mỗi trang giấy trắng là một căn phòng chưa bật đèn.~Every blank page is a room with the lamp still off.~每张白纸都是一间还没点灯的房间。", name: "" }],
      ["experience", "accordion"],
      ["contact", "center"], ["footer", "simple"],
    ],
  },
  {
    id: "roi-nuoc", job: "lam-game", style: "son-mai", face: "khai",
    name: "Đấu trường rối nước~The water puppet arena~水上木偶竞技场",
    hint: "Thiết kế trò chơi, đạo diễn game~For game designers and directors~适合游戏策划与总监",
    owner: ["Trương Thế Khải", "Thiết kế trò chơi~Game designer~游戏策划", "Tôi lấy luật chơi từ những tích trò bà kể.~I take my rules from the plays my grandmother told me.~我的游戏规则，来自外婆讲过的戏。", "Hải Phòng~Hai Phong~海防"],
    works: [
      ["Nữ tướng sen~The lotus general~莲花女将", "Đánh nhanh, đứng yên là chìm.~Fast to strike, sinks if she stands still.~出手迅捷，静止便会下沉。"],
      ["Phượng lửa~The fire phoenix~火凤", "Trùm chương hai, chỉ sợ mưa.~Boss of chapter two, afraid only of rain.~第二章首领，唯一惧怕的是雨。"],
      ["Rùa mang gươm~The sword turtle~负剑神龟", "Đưa người chơi qua hồ nếu trả lời đúng câu đố.~Carries you across the lake if you solve its riddle.~答对谜题，便载你渡湖。"],
      ["Tay trống mặt nạ~The masked drummer~面具鼓手", "Đánh theo nhịp trống của chính bạn.~Fights to the beat you play.~随你敲出的节奏作战。"],
    ],
    skills: ["Thiết kế màn chơi~Level design~关卡设计", "Cân bằng~Balancing~平衡性", "Kịch bản~Narrative~剧情", "Unity", "Làm bản thử~Prototyping~原型制作"],
    path: [
      ["Xưởng Trống Đồng~Bronze Drum Games~铜鼓游戏", "Giám đốc sáng tạo~Creative director~创意总监", "Dẫn nhóm chín người làm Đấu Trường Rối Nước.~Leads nine people making Water Puppet Arena.~带领九人开发《水上木偶竞技场》。"],
      ["Studio Bờ Hồ~Lakeside Studio~湖畔工作室", "Thiết kế màn chơi~Level designer~关卡设计师", "Bốn mươi màn cho một trò giải đố.~Forty levels for a puzzle game.~为一款解谜游戏设计四十关。"],
    ],
    blocks: [
      ["menu", "bar"], ["hero", "cover", { image: "@0" }],
      ["character", "lineup", { title: "Chọn con rối~Choose your puppet~选择你的木偶" }, { role: "", body: "Mỗi con rối một nhịp thở, một cách ngã xuống nước.~Each puppet has its own breath, and its own way of falling into the water.~每个木偶都有自己的呼吸，也有自己落水的方式。", items: [{ image: "@1", name: "Nữ tướng sen~The lotus general~莲花女将" }, { image: "@4", name: "Tay trống~The drummer~鼓手" }, { image: "@3", name: "Rùa mang gươm~The sword turtle~负剑神龟" }, { image: "@2", name: "Phượng lửa~The fire phoenix~火凤" }] }],
      ["games", "shelf", {}, { items: [{ name: "Đấu Trường Rối Nước~Water Puppet Arena~水上木偶竞技场", image: "@0", role: "Đạo diễn, luật chơi~Direction, rules~总监、规则", platform: "PC", year: "2026", url: "" }, { name: "Phượng Lửa~Fire Phoenix~火凤", image: "@2", role: "Thiết kế màn chơi~Level design~关卡设计", platform: "PC", year: "2024", url: "" }, { name: "Câu Đố Hồ Sâu~Riddles of the Deep Lake~深湖之谜", image: "@3", role: "Kịch bản~Narrative~剧情", platform: "Điện thoại~Mobile~手机", year: "2023", url: "" }] }],
      ["storyboard", "panels", { title: "Cảnh mở màn~Opening scene~开场" }, { items: [{ image: "@4", body: "Tiếng trống đầu tiên gọi nước dậy.~The first drumbeat wakes the water.~第一声鼓唤醒水面。" }, { image: "@1", body: "Nữ tướng bước lên lá sen.~The general steps onto a lotus leaf.~女将踏上莲叶。" }, { image: "@2", body: "Mái đình bốc lửa.~The temple roof catches fire.~庙檐燃起火焰。" }] }],
      ["awards", "medals", {}, { items: [{ name: "Trò chơi có hồn nhất~Game with the most soul~最具灵魂游戏", by: "Ngày hội game Việt~Vietnam Game Day~越南游戏节", year: "2026" }, { name: "Giải bản thử~Prototype prize~原型奖", by: "Trại làm game 48 giờ~48-hour game jam~48 小时开发营", year: "2023" }] }],
      ["experience", "split"], ["contact", "center"], ["footer", "big"],
    ],
  },
  {
    id: "xuong-vai", job: "thoi-trang", style: "ap-phich", face: "linh",
    theme: { bg: "#fbeedd", text: "#0f3d2e", accent: "#c9156a" },
    name: "Xưởng vải nở hoa~The blooming atelier~开花的布坊",
    hint: "Nhà thiết kế thời trang, tiệm may~For fashion designers and tailors~适合服装设计师与裁缝店",
    owner: ["Ngô Khánh Linh", "Nhà thiết kế thời trang~Fashion designer~服装设计师", "Tôi cắt áo từ vải còn thừa của phố, nên không bộ nào giống bộ nào.~I cut clothes from the street's leftover cloth, so no two are alike.~我用街坊剩下的布料裁衣，所以没有两件相同。", "Hội An~Hoi An~会安"],
    works: [
      ["Vườn chuối~Banana garden~蕉园", "Áo dài tay rộng, in hoạ tiết lá.~A wide-sleeved tunic with leaf prints.~宽袖长衫，印有叶纹。"],
      ["Đồi vải~Hills of cloth~布之丘", "Mười hai loại vải dệt tay của ba làng.~Twelve handwoven fabrics from three villages.~来自三个村庄的十二种手织布。"],
      ["Mũ mùa hoa~Hats in bloom~花季之帽", "Mũ cói kết hoa vải thừa.~Straw hats trimmed with offcut flowers.~草帽缀以碎布花。"],
      ["Ba chiếc áo khoác~Three coats~三件外套", "Một đường cắt, ba dáng người.~One cut, three bodies.~一种剪裁，三种身形。"],
    ],
    skills: ["Cắt rập~Pattern cutting~打版", "In vải~Textile printing~面料印花", "May tay~Hand sewing~手工缝制", "Tái chế vải~Upcycling~布料再生"],
    path: [
      ["Xưởng Linh~Linh Atelier~Linh 工坊", "Nhà sáng lập~Founder~创始人", "Hai bộ sưu tập nhỏ mỗi năm.~Two small collections a year.~每年两个小系列。"],
      ["Tiệm may Phố Cổ~Old Town Tailors~老城裁缝铺", "Thợ cắt~Cutter~裁剪师", "Sáu năm học đo người mà không cần hỏi.~Six years learning to measure without asking.~六年学会不问便能量体。"],
    ],
    blocks: [
      ["menu", "pill"], ["hero", "split", { image: "@0" }],
      ["divider", "ticker", { title: "Vải thừa không phải vải bỏ~Leftover is not left behind~剩布不是废布" }],
      ["gallery", "mosaic", { title: "Bộ sưu tập Nở~The Bloom collection~「绽放」系列" }, { images: ["@1", "@3", "@2", "@4", "@0"] }],
      ["moodboard", "collage", {}, { images: ["@2", "@3", "@1", "@4"], colors: ["#d81b72", "#f28a1e", "#0f5c43", "#f7b9d0"] }],
      ["process", "film", { title: "Một chiếc áo~One garment~一件衣服" }, { items: [{ image: "@2", name: "Gom vải~Gather~收集布料", body: "Mỗi thứ Hai, đi một vòng các tiệm may.~Every Monday, a walk round the tailors.~每周一走访裁缝铺。" }, { image: "@0", name: "Cắt~Cut~裁剪", body: "Vải bao nhiêu, dáng bấy nhiêu.~The cloth decides the shape.~布有多少，形便如何。" }, { image: "@1", name: "Mặc thử~Wear~试穿", body: "Đi một ngày rồi mới sửa.~Walk in it for a day before mending.~穿上一天再修改。" }] }],
      ["services", "accordion", { title: "Đặt may~Made to order~定制" }, { items: [{ name: "Áo dài~Ao dai~奥黛", body: "Hai lần thử, xong trong ba tuần.~Two fittings, ready in three weeks.~试穿两次，三周完成。", price: "" }, { name: "Áo khoác~Coats~外套", body: "Chọn vải có sẵn trong xưởng.~Choose from the cloth in the atelier.~从工坊现有布料中挑选。", price: "" }, { name: "Sửa đồ cũ~Mending~旧衣改造", body: "Mang tới, mình cùng nghĩ.~Bring it in and we will think together.~带来，我们一起想办法。", price: "" }] }],
      ["contact", "split"], ["footer", "big"],
    ],
  },
];

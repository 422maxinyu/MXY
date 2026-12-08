/*
 * 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Doubao
 * 文件：js/seed.js
 */
/**
 * 内置演示数据：四张表各 20 条模拟数据
 * 未配置 Supabase 时，接口层读取本数据并持久化到 localStorage，
 * 保证增删改查、分页、统计等功能可完整演示。
 */
window.MA_SEED_DATA = {
  MA_categories: [
    { id: 1, name: "手机", slug: "phone", icon: "phone", sort: 1 },
    { id: 2, name: "耳机", slug: "earphone", icon: "earbuds", sort: 2 },
    { id: 3, name: "穿戴", slug: "wearable", icon: "watch", sort: 3 },
    { id: 4, name: "平板", slug: "pad", icon: "pad", sort: 4 },
    { id: 5, name: "电视", slug: "tv", icon: "tv", sort: 5 },
    { id: 6, name: "家电", slug: "appliance", icon: "home", sort: 6 },
    { id: 7, name: "配件", slug: "accessory", icon: "powerbank", sort: 7 },
    { id: 8, name: "笔记本", slug: "laptop", icon: "pad", sort: 8 },
    { id: 9, name: "音箱", slug: "speaker", icon: "earbuds", sort: 9 },
    { id: 10, name: "路由器", slug: "router", icon: "home", sort: 10 },
    { id: 11, name: "智能家居", slug: "smarthome", icon: "home", sort: 11 },
    { id: 12, name: "厨电", slug: "kitchen", icon: "home", sort: 12 },
    { id: 13, name: "出行", slug: "travel", icon: "watch", sort: 13 },
    { id: 14, name: "办公", slug: "office", icon: "pad", sort: 14 },
    { id: 15, name: "健康", slug: "health", icon: "watch", sort: 15 },
    { id: 16, name: "安防", slug: "security", icon: "home", sort: 16 },
    { id: 17, name: "摄影", slug: "photo", icon: "phone", sort: 17 },
    { id: 18, name: "儿童", slug: "kids", icon: "watch", sort: 18 },
    { id: 19, name: "宠物", slug: "pet", icon: "home", sort: 19 },
    { id: 20, name: "清洁", slug: "cleaning", icon: "home", sort: 20 }
  ],
  MA_products: [
    {
      id: 1, name: "小米手环 11", subtitle: "9.99mm 纤薄机身，24 天超长续航",
      price: 269, old_price: 299, image: "images/p_band.jpg", category_id: 3,
      stock: 120, sales: 3200, tags: "新品", color: "曜石黑 / 月光白",
      description: "1.72 英寸 AMOLED 大屏，支持 150+ 运动模式、全天候心率血氧监测。5ATM 防水，磁吸快充 5 分钟可用 2 天。",
      specs: "屏幕:1.72英寸 AMOLED|续航:24天|防水:5ATM|重量:15.5g|连接:蓝牙5.4"
    },
    {
      id: 2, name: "REDMI 头戴降噪耳机", subtitle: "40mm 超大镀钛动圈｜深度主动降噪",
      price: 349, old_price: 399, image: "images/p_headphone.jpg", category_id: 2,
      stock: 80, sales: 1500, tags: "热销", color: "爵士蓝 / 摇滚黑 / 交响白",
      description: "40mm 镀钛复合振膜，最高 46dB 深度降噪，支持双设备连接与小米澎湃智联，续航 70 小时。",
      specs: "单元:40mm镀钛|降噪:46dB|续航:70小时|重量:245g|充电:Type-C"
    },
    {
      id: 3, name: "Xiaomi 耳夹式耳机", subtitle: "轻盈无感佩戴｜智能降噪",
      price: 749, old_price: 849, image: "images/p_buds1.jpg", category_id: 2,
      stock: 40, sales: 620, tags: "旗舰", color: "星霜白 / 曜夜黑",
      description: "开放式声学结构，久戴不闷耳；双麦克风 AI 通话降噪，单次续航 8 小时，配合充电盒可达 38 小时。",
      specs: "形态:耳夹式|续航:38小时(含盒)|蓝牙:5.4|重量:5.2g/只|防水:IP54"
    },
    {
      id: 4, name: "REDMI Buds 8", subtitle: "至高 50dB 宽频降噪｜11mm 高动态单元",
      price: 229, old_price: 249, image: "images/p_buds2.jpg", category_id: 2,
      stock: 200, sales: 4200, tags: "爆款", color: "冰釉白 / 子夜黑",
      description: "11mm 高动态驱动单元，50dB 深度降噪，支持自适应降噪与通透模式，单次续航 10 小时。",
      specs: "单元:11mm|降噪:50dB|续航:40小时(含盒)|蓝牙:5.4|防水:IP54"
    },
    {
      id: 5, name: "Xiaomi 15", subtitle: "徕卡光学全焦段四摄｜骁龙 8 至尊版",
      price: 4499, old_price: 4999, image: "images/p_phone.jpg", category_id: 1,
      stock: 30, sales: 980, tags: "旗舰", color: "白色 / 黑色 / 亮银",
      description: "6.36 英寸 1.5K 全等深微曲屏，骁龙 8 至尊版，徕卡三摄 50MP 全焦段，5400mAh 金沙江电池，90W 快充。",
      specs: "屏幕:6.36英寸1.5K|处理器:骁龙8至尊版|影像:50MP三摄|电池:5400mAh|快充:90W"
    },
    {
      id: 6, name: "Xiaomi Pad 7 Pro", subtitle: "11.2 英寸 3.2K 高刷屏｜旗舰性能",
      price: 1999, old_price: 2299, image: "images/p_pad.jpg", category_id: 4,
      stock: 60, sales: 720, tags: "新品", color: "浅湾蓝 / 黑色 / 白色",
      description: "11.2 英寸 3.2K 144Hz 屏幕，第三代骁龙 8s 移动平台，8850mAh 电池，支持小米焦点触控笔与键盘。",
      specs: "屏幕:11.2英寸3.2K|刷新率:144Hz|处理器:骁龙8s Gen3|电池:8850mAh|重量:500g"
    },
    {
      id: 7, name: "小米电视 S Pro Mini LED", subtitle: "65 英寸 Mini LED｜千级分区背光",
      price: 4999, old_price: 5499, image: "images/p_tv.jpg", category_id: 5,
      stock: 15, sales: 320, tags: "高端", color: "黑色",
      description: "65 英寸 4K 144Hz Mini LED，1152 分区背光，峰值亮度 2200nits，杜比视界·全景声，澎湃 OS 系统。",
      specs: "尺寸:65英寸|分辨率:4K 144Hz|背光:MiniLED 1152分区|亮度:2200nits|音响:杜比全景声"
    },
    {
      id: 8, name: "小米手表 S4", subtitle: "1.43 英寸 AMOLED｜双频 GPS 精准定位",
      price: 999, old_price: 1199, image: "images/p_watch.jpg", category_id: 3,
      stock: 90, sales: 810, tags: "热销", color: "银色 / 黑色",
      description: "1.43 英寸 AMOLED 屏幕，支持 150+ 运动模式、双频五星定位、全天血氧心率监测，续航 15 天。",
      specs: "屏幕:1.43英寸AMOLED|续航:15天|定位:双频五星|防水:5ATM|重量:41g"
    },
    {
      id: 9, name: "米家扫拖机器人 5", subtitle: "自清洁基站｜激光导航全屋规划",
      price: 2999, old_price: 3599, image: "images/p_vacuum.jpg", category_id: 6,
      stock: 25, sales: 460, tags: "智能", color: "白色",
      description: "LDS 激光导航，6000Pa 大吸力，双旋转拖布自动清洗烘干，支持米家 App 全屋智能联动。",
      specs: "吸力:6000Pa|导航:LDS激光|基站:自清洁+热风烘干|尘盒:400ml|水箱:自动补水"
    },
    {
      id: 10, name: "小米移动电源 20000mAh", subtitle: "22.5W 双向快充｜三口输出",
      price: 199, old_price: 229, image: "images/p_powerbank.jpg", category_id: 7,
      stock: 300, sales: 5200, tags: "必备", color: "白色",
      description: "20000mAh 大容量，支持 22.5W 双向快充，双 USB-A + Type-C 三口输出，可同时为三台设备充电。",
      specs: "容量:20000mAh|功率:22.5W|接口:USB-A×2+Type-C|重量:440g|电芯:锂聚合物"
    },
    {
      id: 11, name: "Xiaomi 笔记本 Pro 14", subtitle: "3.1K 触控屏｜酷睿 Ultra 7 处理器",
      price: 5499, old_price: 5999, image: "images/p_laptop.jpg", category_id: 8,
      stock: 18, sales: 210, tags: "高端", color: "星灰",
      description: "14 英寸 3.1K 120Hz 触控屏，酷睿 Ultra 7 155H，32GB LPDDR5X 内存，1TB 固态硬盘，全金属机身 1.39kg。",
      specs: "屏幕:14英寸3.1K 120Hz|处理器:Ultra7 155H|内存:32GB|硬盘:1TB|重量:1.39kg"
    },
    {
      id: 12, name: "小米智能音箱 Pro", subtitle: "7 单元声学｜澎湃 OS 语音中枢",
      price: 399, old_price: 449, image: "images/p_speaker.jpg", category_id: 9,
      stock: 150, sales: 1800, tags: "智能", color: "白色",
      description: "7 单元发声，2.5 英寸低音单元 + 6 个全频单元，支持空间音频与全屋语音控制，内置蓝牙网关。",
      specs: "单元:7单元|功率:40W|连接:WiFi6+蓝牙5.3|语音:小爱同学|尺寸:180×180×200mm"
    },
    {
      id: 13, name: "小米路由器 BE6500 Pro", subtitle: "Wi-Fi 7 三频｜全屋覆盖",
      price: 699, old_price: 799, image: "images/p_router.jpg", category_id: 10,
      stock: 110, sales: 960, tags: "新品", color: "黑色",
      description: "Wi-Fi 7 三频并发 6500Mbps，6 根高增益天线，内置蓝牙网关与 NFC 一键连接，支持 Mesh 组网。",
      specs: "标准:Wi-Fi7|速率:6500Mbps|天线:6根|网口:2.5G×1+千兆×3|覆盖:150㎡"
    },
    {
      id: 14, name: "米家空气净化器 5", subtitle: "除醛除菌｜CADR 600",
      price: 1299, old_price: 1499, image: "images/p_purifier.jpg", category_id: 11,
      stock: 45, sales: 380, tags: "健康", color: "白色",
      description: "颗粒物 CADR 600m³/h，甲醛 CADR 300m³/h，三层复合滤芯，支持米家 App 与语音控制，适用 42-72㎡。",
      specs: "CADR:600m³/h|甲醛CADR:300m³/h|滤芯:三层复合|噪音:33dB|适用面积:42-72㎡"
    },
    {
      id: 15, name: "米家电饭煲 Pro 4L", subtitle: "IH 电磁加热｜24 小时预约",
      price: 499, old_price: 599, image: "images/p_cooker.jpg", category_id: 12,
      stock: 70, sales: 540, tags: "热销", color: "白色",
      description: "4L 容量 IH 电磁加热，3mm 厚釜内胆，支持 24 小时预约与 12 种烹饪模式，米家 App 远程操控。",
      specs: "容量:4L|加热:IH电磁|内胆:3mm厚釜|模式:12种|预约:24小时"
    },
    {
      id: 16, name: "小米电动滑板车 5 Pro", subtitle: "45km 续航｜双制动系统",
      price: 2499, old_price: 2799, image: "images/p_scooter.jpg", category_id: 13,
      stock: 22, sales: 180, tags: "出行", color: "深灰",
      description: "500W 无刷电机，最高时速 25km/h，续航 45km，前后双制动 + 电子刹车，一秒折叠，承重 120kg。",
      specs: "电机:500W|续航:45km|极速:25km/h|制动:前后双刹|承重:120kg"
    },
    {
      id: 17, name: "米家电动牙刷 T700", subtitle: "声波马达｜智能压力感应",
      price: 299, old_price: 349, image: "images/p_toothbrush.jpg", category_id: 15,
      stock: 260, sales: 2100, tags: "健康", color: "白色",
      description: "磁悬浮声波马达 31000 次/分钟，智能压力感应防牙龈损伤，4 种清洁模式，续航 30 天。",
      specs: "频率:31000次/分|模式:4种|续航:30天|防水:IPX7|充电:Type-C"
    },
    {
      id: 18, name: "小米智能门锁 M30", subtitle: "3D 人脸识别｜猫眼可视对讲",
      price: 1499, old_price: 1699, image: "images/p_lock.jpg", category_id: 16,
      stock: 35, sales: 260, tags: "安防", color: "星空灰",
      description: "3D 结构光人脸识别 0.5 秒开锁，内置猫眼摄像头与可视对讲，支持指纹、密码、NFC 等 8 种开锁方式。",
      specs: "识别:3D人脸|开锁:8种方式|猫眼:160°广角|电池:8000mAh|续航:12个月"
    },
    {
      id: 19, name: "Xiaomi 14 Ultra 摄影套装", subtitle: "专业影像手柄｜徕卡四摄",
      price: 999, old_price: 1199, image: "images/p_photokit.jpg", category_id: 17,
      stock: 28, sales: 340, tags: "摄影", color: "黑色",
      description: "专属摄影手柄含快门键与变焦拨杆，附赠 67mm 滤镜转接环，配合徕卡四摄实现专业级拍摄体验。",
      specs: "套装:手柄+转接环|滤镜口径:67mm|电池:1500mAh|兼容:14 Ultra|重量:180g"
    },
    {
      id: 20, name: "米家儿童手表 8", subtitle: "双摄视频通话｜AI 定位",
      price: 799, old_price: 899, image: "images/p_watch.jpg", category_id: 18,
      stock: 55, sales: 620, tags: "儿童", color: "天空蓝 / 樱花粉",
      description: "1.68 英寸大屏，前置 + 侧置双摄支持视频通话，九重 AI 定位精度 5 米，支持 SOS 一键求助。",
      specs: "屏幕:1.68英寸|定位:九重AI定位|摄像:双摄|防水:IPX8|续航:5天"
    }
  ],
  MA_users: [
    { id: 1, username: "admin", password: "admin123", phone: "13800000001", role: "admin", created_at: "2026-09-01" },
    { id: 2, username: "maxinyu", password: "123456", phone: "13800000002", role: "user", created_at: "2026-09-10" },
    { id: 3, username: "xiaomi_fan", password: "123456", phone: "13800000003", role: "user", created_at: "2026-10-02" },
    { id: 4, username: "leike", password: "123456", phone: "13800000004", role: "user", created_at: "2026-10-21" },
    { id: 5, username: "zhangsan", password: "123456", phone: "13800000005", role: "user", created_at: "2026-10-23" },
    { id: 6, username: "lisi", password: "123456", phone: "13800000006", role: "user", created_at: "2026-10-25" },
    { id: 7, username: "wangwu", password: "123456", phone: "13800000007", role: "user", created_at: "2026-10-27" },
    { id: 8, username: "chenqi", password: "123456", phone: "13800000008", role: "user", created_at: "2026-10-29" },
    { id: 9, username: "liuyi", password: "123456", phone: "13800000009", role: "user", created_at: "2026-11-01" },
    { id: 10, username: "zhaoliu", password: "123456", phone: "13800000010", role: "user", created_at: "2026-11-02" },
    { id: 11, username: "sunba", password: "123456", phone: "13800000011", role: "user", created_at: "2026-11-04" },
    { id: 12, username: "zhoujiu", password: "123456", phone: "13800000012", role: "user", created_at: "2026-11-06" },
    { id: 13, username: "wujia", password: "123456", phone: "13800000013", role: "user", created_at: "2026-11-08" },
    { id: 14, username: "zhengshi", password: "123456", phone: "13800000014", role: "user", created_at: "2026-11-10" },
    { id: 15, username: "fengyi", password: "123456", phone: "13800000015", role: "user", created_at: "2026-11-12" },
    { id: 16, username: "chuer", password: "123456", phone: "13800000016", role: "user", created_at: "2026-11-14" },
    { id: 17, username: "weisan", password: "123456", phone: "13800000017", role: "user", created_at: "2026-11-16" },
    { id: 18, username: "jiangsi", password: "123456", phone: "13800000018", role: "user", created_at: "2026-11-18" },
    { id: 19, username: "shenwu", password: "123456", phone: "13800000019", role: "user", created_at: "2026-11-20" },
    { id: 20, username: "hanliu", password: "123456", phone: "13800000020", role: "user", created_at: "2026-11-22" }
  ],
  MA_orders: [
    { id: 1001, user_id: 2, items: [{"product_id":4,"name":"REDMI Buds 8","price":229,"qty":2}], total: 458, status: "已完成", created_at: "2026-11-04" },
    { id: 1002, user_id: 3, items: [{"product_id":1,"name":"小米手环 11","price":269,"qty":1}], total: 269, status: "已完成", created_at: "2026-11-06" },
    { id: 1003, user_id: 2, items: [{"product_id":5,"name":"Xiaomi 15","price":4499,"qty":1}], total: 4499, status: "已发货", created_at: "2026-11-12" },
    { id: 1004, user_id: 4, items: [{"product_id":10,"name":"小米移动电源 20000mAh","price":199,"qty":3}], total: 597, status: "已完成", created_at: "2026-11-15" },
    { id: 1005, user_id: 3, items: [{"product_id":2,"name":"REDMI 头戴降噪耳机","price":349,"qty":1}], total: 349, status: "待发货", created_at: "2026-11-19" },
    { id: 1006, user_id: 2, items: [{"product_id":9,"name":"米家扫拖机器人 5","price":2999,"qty":1}], total: 2999, status: "已完成", created_at: "2026-11-21" },
    { id: 1007, user_id: 4, items: [{"product_id":4,"name":"REDMI Buds 8","price":229,"qty":1},{"product_id":1,"name":"小米手环 11","price":269,"qty":1}], total: 498, status: "已取消", created_at: "2026-11-23" },
    { id: 1008, user_id: 3, items: [{"product_id":6,"name":"Xiaomi Pad 7 Pro","price":1999,"qty":1}], total: 1999, status: "已发货", created_at: "2026-11-25" },
    { id: 1009, user_id: 2, items: [{"product_id":3,"name":"Xiaomi 耳夹式耳机","price":749,"qty":1}], total: 749, status: "待发货", created_at: "2026-11-27" },
    { id: 1010, user_id: 4, items: [{"product_id":7,"name":"小米电视 S Pro Mini LED","price":4999,"qty":1}], total: 4999, status: "已完成", created_at: "2026-11-29" },
    { id: 1011, user_id: 3, items: [{"product_id":8,"name":"小米手表 S4","price":999,"qty":1}], total: 999, status: "待发货", created_at: "2026-12-01" },
    { id: 1012, user_id: 2, items: [{"product_id":4,"name":"REDMI Buds 8","price":229,"qty":1}], total: 229, status: "已完成", created_at: "2026-12-02" },
    { id: 1013, user_id: 5, items: [{"product_id":11,"name":"Xiaomi 笔记本 Pro 14","price":5499,"qty":1}], total: 5499, status: "已发货", created_at: "2026-12-03" },
    { id: 1014, user_id: 6, items: [{"product_id":12,"name":"小米智能音箱 Pro","price":399,"qty":1},{"product_id":13,"name":"小米路由器 BE6500 Pro","price":699,"qty":1}], total: 1098, status: "待发货", created_at: "2026-12-03" },
    { id: 1015, user_id: 7, items: [{"product_id":14,"name":"米家空气净化器 5","price":1299,"qty":1}], total: 1299, status: "已完成", created_at: "2026-12-04" },
    { id: 1016, user_id: 8, items: [{"product_id":15,"name":"米家电饭煲 Pro 4L","price":499,"qty":1},{"product_id":17,"name":"米家电动牙刷 T700","price":299,"qty":2}], total: 1097, status: "已完成", created_at: "2026-12-05" },
    { id: 1017, user_id: 9, items: [{"product_id":18,"name":"小米智能门锁 M30","price":1499,"qty":1}], total: 1499, status: "待发货", created_at: "2026-12-05" },
    { id: 1018, user_id: 10, items: [{"product_id":19,"name":"Xiaomi 14 Ultra 摄影套装","price":999,"qty":1}], total: 999, status: "已发货", created_at: "2026-12-06" },
    { id: 1019, user_id: 11, items: [{"product_id":20,"name":"米家儿童手表 8","price":799,"qty":1},{"product_id":1,"name":"小米手环 11","price":269,"qty":1}], total: 1068, status: "待发货", created_at: "2026-12-06" },
    { id: 1020, user_id: 12, items: [{"product_id":16,"name":"小米电动滑板车 5 Pro","price":2499,"qty":1}], total: 2499, status: "已完成", created_at: "2026-12-07" }
  ]
};

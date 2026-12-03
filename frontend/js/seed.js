/**
 * 内置演示数据（马欣宇 24001010422）
 * 未配置 Supabase 时，接口层会读取此数据并持久化到 localStorage，
 * 保证增删改查、分页、统计等功能可完整演示。
 */
window.SEED_DATA = {
  categories: [
    { id: 1, name: "手机", slug: "phone", icon: "phone", sort: 1 },
    { id: 2, name: "耳机", slug: "earphone", icon: "earbuds", sort: 2 },
    { id: 3, name: "穿戴", slug: "wearable", icon: "watch", sort: 3 },
    { id: 4, name: "平板", slug: "pad", icon: "pad", sort: 4 },
    { id: 5, name: "电视", slug: "tv", icon: "tv", sort: 5 },
    { id: 6, name: "家电", slug: "appliance", icon: "home", sort: 6 },
    { id: 7, name: "配件", slug: "accessory", icon: "powerbank", sort: 7 }
  ],
  products: [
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
    }
  ],
  users: [
    { id: 1, username: "admin", password: "admin123", phone: "13800000001", role: "admin", created_at: "2026-09-01" },
    { id: 2, username: "maxinyu", password: "123456", phone: "13800000002", role: "user", created_at: "2026-09-10" },
    { id: 3, username: "xiaomi_fan", password: "123456", phone: "13800000003", role: "user", created_at: "2026-10-02" },
    { id: 4, username: "leike", password: "123456", phone: "13800000004", role: "user", created_at: "2026-10-21" }
  ],
  orders: [
    { id: 1001, user_id: 2, items: [{ product_id: 4, name: "REDMI Buds 8", price: 229, qty: 2 }], total: 458, status: "已完成", created_at: "2026-11-04" },
    { id: 1002, user_id: 3, items: [{ product_id: 1, name: "小米手环 11", price: 269, qty: 1 }], total: 269, status: "已完成", created_at: "2026-11-06" },
    { id: 1003, user_id: 2, items: [{ product_id: 5, name: "Xiaomi 15", price: 4499, qty: 1 }], total: 4499, status: "已发货", created_at: "2026-11-12" },
    { id: 1004, user_id: 4, items: [{ product_id: 10, name: "小米移动电源 20000mAh", price: 199, qty: 3 }], total: 597, status: "已完成", created_at: "2026-11-15" },
    { id: 1005, user_id: 3, items: [{ product_id: 2, name: "REDMI 头戴降噪耳机", price: 349, qty: 1 }], total: 349, status: "待发货", created_at: "2026-11-19" },
    { id: 1006, user_id: 2, items: [{ product_id: 9, name: "米家扫拖机器人 5", price: 2999, qty: 1 }], total: 2999, status: "已完成", created_at: "2026-11-21" },
    { id: 1007, user_id: 4, items: [{ product_id: 4, name: "REDMI Buds 8", price: 229, qty: 1 }, { product_id: 1, name: "小米手环 11", price: 269, qty: 1 }], total: 498, status: "已取消", created_at: "2026-11-23" },
    { id: 1008, user_id: 3, items: [{ product_id: 6, name: "Xiaomi Pad 7 Pro", price: 1999, qty: 1 }], total: 1999, status: "已发货", created_at: "2026-11-25" },
    { id: 1009, user_id: 2, items: [{ product_id: 3, name: "Xiaomi 耳夹式耳机", price: 749, qty: 1 }], total: 749, status: "待发货", created_at: "2026-11-27" },
    { id: 1010, user_id: 4, items: [{ product_id: 7, name: "小米电视 S Pro Mini LED", price: 4999, qty: 1 }], total: 4999, status: "已完成", created_at: "2026-11-29" },
    { id: 1011, user_id: 3, items: [{ product_id: 8, name: "小米手表 S4", price: 999, qty: 1 }], total: 999, status: "待发货", created_at: "2026-12-01" },
    { id: 1012, user_id: 2, items: [{ product_id: 4, name: "REDMI Buds 8", price: 229, qty: 1 }], total: 229, status: "已完成", created_at: "2026-12-02" }
  ]
};

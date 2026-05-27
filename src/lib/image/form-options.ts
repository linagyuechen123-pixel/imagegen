export type OptionItem = { value: string; label: string; prompt: string };

export const imageTypeOptions: OptionItem[] = [
  { value: "poster", label: "海报", prompt: "a promotional poster" },
  { value: "ecommerce_main_image", label: "电商主图", prompt: "an e-commerce main product image" },
  { value: "social_media", label: "社媒配图", prompt: "a social media visual" },
  { value: "avatar_character", label: "头像/角色", prompt: "an avatar or character portrait" },
  { value: "product_concept", label: "产品概念图", prompt: "a product concept image" },
  { value: "background", label: "背景图", prompt: "a background image" },
  { value: "cover", label: "封面图", prompt: "a cover image" },
];

export const sceneOptions: OptionItem[] = [
  { value: "indoor", label: "室内", prompt: "in an indoor environment" },
  { value: "outdoor", label: "户外", prompt: "in an outdoor environment" },
  { value: "studio", label: "工作室", prompt: "in a clean professional studio" },
  { value: "nature", label: "自然", prompt: "surrounded by natural scenery" },
  { value: "city", label: "城市街头", prompt: "on a modern city street" },
  { value: "future", label: "未来科技", prompt: "in a futuristic technology setting" },
  { value: "festival", label: "节日活动", prompt: "in a festive campaign setting" },
  { value: "solid_backdrop", label: "纯色棚拍", prompt: "against a solid studio backdrop" },
];

export const compositionOptions: OptionItem[] = [
  { value: "centered", label: "居中构图", prompt: "centered composition" },
  { value: "rule_of_thirds", label: "三分法", prompt: "rule-of-thirds composition" },
  { value: "symmetrical", label: "对称构图", prompt: "symmetrical composition" },
  { value: "close_up", label: "近景特写", prompt: "close-up composition" },
  { value: "top_down", label: "俯视", prompt: "top-down view" },
  { value: "low_angle", label: "仰视", prompt: "low-angle view" },
  { value: "whitespace", label: "留白构图", prompt: "composition designed around clear whitespace" },
  { value: "wide_scene", label: "场景全景", prompt: "wide environmental composition" },
];

export const whitespaceOptions: OptionItem[] = [
  { value: "none", label: "无要求", prompt: "no specific whitespace requirement" },
  { value: "top", label: "顶部留白", prompt: "clear whitespace at the top for headline text" },
  { value: "bottom", label: "底部留白", prompt: "clear whitespace at the bottom for captions or buttons" },
  { value: "left", label: "左侧留白", prompt: "clear whitespace on the left for copy" },
  { value: "right", label: "右侧留白", prompt: "clear whitespace on the right for copy" },
  { value: "all_sides", label: "四周留白", prompt: "balanced whitespace around the subject" },
  { value: "large", label: "大面积留白", prompt: "large intentional negative space for layout flexibility" },
];

export const styleOptions: OptionItem[] = [
  { value: "realistic_photo", label: "写实摄影", prompt: "realistic commercial photography" },
  { value: "three_d_render", label: "3D 渲染", prompt: "high-end 3D render" },
  { value: "illustration", label: "插画", prompt: "polished digital illustration" },
  { value: "minimal", label: "极简", prompt: "minimalist visual design" },
  { value: "cinematic", label: "电影感", prompt: "cinematic visual style" },
  { value: "guochao", label: "国潮", prompt: "modern Chinese guochao-inspired design elements" },
  { value: "watercolor", label: "水彩", prompt: "delicate watercolor style" },
  { value: "cyberpunk", label: "赛博朋克", prompt: "cyberpunk neon atmosphere" },
];

export interface DishCardItem {
  name: string;
  price: string;
  description: string;
  image: string;
  alt: string;
}

export const HERO_BANNERS = [
  {
    src: "/wp-content/uploads/2026/07/20-web.jpg-1.jpeg",
    alt: "Indian takeaway dishes including curries, biryani, naan, and desserts from Crown Indian Cuisine Windang.",
    badge: "20% Off Special",
  },
  {
    src: "/wp-content/uploads/2025/11/1-nov-A-5-for-mobile.jpg",
    alt: "Crown Indian Cuisine Windang - Authentic Indian flavors, grand opening celebration, dine-in, takeaway, delivery.",
    badge: "Dine-In • Takeaway • Delivery",
  },
  {
    src: "/wp-content/uploads/2025/11/18-nov-for-mobile-a-5-size.jpg",
    alt: "Fresh Indian lunch box with naan, rice, and curry at Crown Indian Cuisine Windang.",
    badge: "Everyday Value Meals",
  },
];

export const FEATURED_TRADITIONAL_DISHES: DishCardItem[] = [
  {
    name: "Assorted veg platter",
    price: "$26.01",
    description: "Samosa, gadbad bajiya and aloo tikki (2pcs each).",
    image: "/wp-content/uploads/2025/09/a-1.jpg",
    alt: "Crispy Indian potato cutlets served with fresh herbs and spices at Crown Indian Cuisine Windang.",
  },
  {
    name: "Punjabi Samosa (V)",
    price: "$8.01",
    description: "A short pocket pastry filled with vegetables and spices, served with mint sauce.",
    image: "/wp-content/uploads/2025/09/veg-s.jpg",
    alt: "Crispy Indian samosas served with spicy chutneys at Crown Indian Cuisine Windang in Australia.",
  },
  {
    name: "Gadbad Bhajiya (V, GF)",
    price: "$12.51",
    description: "Onion, potato, cauliflower, zucchini and spinach fritters.",
    image: "/wp-content/uploads/2025/09/Gadbad-Bhajiya.jpg",
    alt: "Gadbad Bhajiya crispy Indian vegetable fritters at Crown Indian Windang.",
  },
  {
    name: "Mix platter",
    price: "$34.11",
    description: "Chicken tikka, fish pakora, samosa and bajiya (2pcs each).",
    image: "/wp-content/uploads/2025/09/chi.jpg",
    alt: "Mix platter served at Crown Indian Cuisine Windang.",
  },
  {
    name: "Paneer Taka-Tak (GF)",
    price: "$20.61",
    description:
      "Paneer cubes tossed with diced onion & bell peppers, cooked in onion tomato masala with grounded kadhai masala.",
    image: "/wp-content/uploads/2025/09/pPaneer-Tikka-.jpg",
    alt: "Crispy grilled paneer with Indian spices, served with fresh herbs and vegetables.",
  },
  {
    name: "Tandoori chicken tikka (GF)",
    price: "$17.01",
    description:
      "Roasted boneless chicken pieces marinated in yogurt, ginger, garlic and blend of aromatic Indian spices.",
    image: "/wp-content/uploads/2025/09/chick.jpg",
    alt: "Juicy grilled chicken tikka with Indian spices on black platter, garnished with cilantro.",
  },
];

export const OCCASION_MENU_TABS: Array<{ id: string; label: string; items: DishCardItem[] }> = [
  {
    id: "veg-appetizers",
    label: "Appetizers (Vegetarian)",
    items: [
      {
        name: "Punjabi Samosa (V)",
        price: "$8.90",
        description: "A short pocket pastry filled with vegetables and spices, served with mint sauce.",
        image: "/wp-content/uploads/2025/09/sam.jpg",
        alt: "Crispy Indian samosas on a red plate with green chili peppers and mint leaves.",
      },
      {
        name: "Gadbad Bhajiya (V, GF)",
        price: "$13.90",
        description: "Onion, potato, cauliflower, zucchini and spinach fritters.",
        image: "/wp-content/uploads/2025/09/2148739184.jpg",
        alt: "Crispy Indian fritters on a traditional clay plate.",
      },
      {
        name: "Surkh Laal Paneer Tikka (GF)",
        price: "$19.90",
        description: "Fresh cottage cheese cubes marinated with red tomato chutney and spices cooked in tandoor.",
        image: "/wp-content/uploads/2025/09/a.jpg",
        alt: "Skewers of grilled Indian paneer tikka with herbs and spices.",
      },
      {
        name: "Aloo Tikki",
        price: "$15.90",
        description: "Crispy fried potato patties.",
        image: "/wp-content/uploads/2025/09/allu.jpg",
        alt: "Crispy Indian potato cutlets on a wooden serving platter with cilantro garnish.",
      },
    ],
  },
  {
    id: "non-veg-appetizers",
    label: "Appetizers (Non-Vegetarian)",
    items: [
      {
        name: "Kasoori Murgh Boti (GF)",
        price: "$18.90",
        description: "Charcoal grilled boneless chicken pieces marinated with dried fenugreek leaves, yogurt and spices.",
        image: "/wp-content/uploads/2025/09/d.jpg",
        alt: "Kasoori Murgh Boti with fresh herbs.",
      },
      {
        name: "Tandoori Murga (Full / Half) (GF)",
        price: "$15.90/26.90",
        description: "Whole chicken marinated in lime juice, yogurt, red chilli and spices, grilled in tandoor.",
        image: "/wp-content/uploads/2025/09/Tandoori-Murga.jpg",
        alt: "Crown Indian Cuisine Windang grilled tandoori chicken with salad and dipping sauce.",
      },
      {
        name: "Tandoori chicken tikka (GF)",
        price: "$18.90",
        description: "Roasted boneless chicken pieces marinated in yogurt, ginger, garlic and blend of aromatic Indian spices.",
        image: "/wp-content/uploads/2025/09/chicken-tikka.jpg",
        alt: "Juicy grilled Indian chicken skewers with spicy marinade.",
      },
      {
        name: "Fish pakora",
        price: "$19.90",
        description: "Battered fried barramundi fish marinated in gram flour, Indian spices and fresh ginger garlic paste.",
        image: "/wp-content/uploads/2025/09/Fish-pakora.jpg",
        alt: "Freshly cooked fish pakora with authentic Indian spices.",
      },
      {
        name: "Lamb seekh kebab (GF)",
        price: "$18.90",
        description: "Lamb skewers made from lamb mince and fresh herbs and spices, then roasted in tandoor (clay oven).",
        image: "/wp-content/uploads/2025/09/Lamb-seekh-kebab.jpg",
        alt: "Delicious Indian lamb seekh kebabs with fresh vegetables.",
      },
      {
        name: "Lamb chops",
        price: "$20.90",
        description: "Tender, flavourful lamb chops marinated overnight with yogurt and spices, traditionally cooked in tandoor oven.",
        image: "/wp-content/uploads/2025/09/Lamb-chops.jpg",
        alt: "Succulent grilled lamb chops with Indian spices at Crown Indian Cuisine Windang.",
      },
    ],
  },
  {
    id: "non-veg-mains",
    label: "Non-Veg. Mains",
    items: [
      {
        name: "Butter Chicken (GF)",
        price: "$23.90",
        description: "Chicken cooked in tandoor simmered in satin smooth tomato gravy scented with fenugreek.",
        image: "/wp-content/uploads/2025/09/Dal-Makhani-2.jpg",
        alt: "Butter Chicken at Crown Indian Windang.",
      },
      {
        name: "Crown's kitchen Tariwala Murgh (GF)",
        price: "$23.90",
        description: "A simple chicken curry, best preparation of chicken cooked in fresh coriander, onion tomato gravy.",
        image: "/wp-content/uploads/2025/09/Crowns-kitchen-Tariwala-Murgh.jpg",
        alt: "Tariwala Murgh chicken curry with herbs in copper serving dish.",
      },
      {
        name: "Murgh Methi Malai (GF, N)",
        price: "$23.90",
        description: "Chicken cooked in creamy fenugreek gravy.",
        image: "/wp-content/uploads/2025/09/Murgh-Methi-Malai.jpg",
        alt: "Savory Murgh Methi Malai chicken curry with herbs and spices.",
      },
      {
        name: "Kadhai Chicken (GF)",
        price: "$23.90",
        description: "A delicious, spicy & flavorful dish made with chicken, onions, tomatoes, ginger, garlic & fresh ground spices.",
        image: "/wp-content/uploads/2025/09/nin.jpg",
        alt: "Kadhai Chicken at Crown Indian Windang.",
      },
      {
        name: "Mango chicken",
        price: "$23.90",
        description: "Chicken cooked in mango buttery creamy gravy.",
        image: "/wp-content/uploads/2025/09/nin.jpg",
        alt: "Mango chicken at Crown Indian Windang.",
      },
      {
        name: "Chicken vindaloo",
        price: "$23.90",
        description: "Chicken cooked in spicy gravy made by using hot aromatic spices.",
        image: "/wp-content/uploads/2025/09/Chicken-vindaloo.jpg",
        alt: "Spicy Chicken vindaloo in a stainless steel bowl.",
      },
      {
        name: "Chicken korma (N)",
        price: "$23.90",
        description: "Chicken braised in a rich creamy sauce made of spices and nuts.",
        image: "/wp-content/uploads/2025/09/Chicken-korma.jpg",
        alt: "Chicken korma with cilantro at Crown Indian Cuisine Windang.",
      },
      {
        name: "Chicken saagwala",
        price: "$23.90",
        description: "Chicken cooked in spinach curry with aromatic herbs and spices.",
        image: "/wp-content/uploads/2025/09/d.jpg",
        alt: "Chicken saagwala curry in cast iron dish with fresh spinach.",
      },
    ],
  },
  {
    id: "veg-mains",
    label: "Veg. Mains",
    items: [
      {
        name: "Taazi Bhuni Subziyan (V, GF)",
        price: "$20.90",
        description: "Seasonal mix vegetable cooked in onion tomato masala.",
        image: "/wp-content/uploads/2025/09/Taazi-Bhuni-Subziyan.jpg",
        alt: "Fresh mixed vegetable dish at Crown Indian Cuisine Windang.",
      },
      {
        name: "Panch Phoron Aloo Gobhi (V, GF)",
        price: "$20.90",
        description: "Potato and cauliflower cooked in rich onion tomato masala and tempered with Indian five spices blend.",
        image: "/wp-content/uploads/2025/09/6839.jpg",
        alt: "Panch Phoron Aloo Gobhi in a rustic bowl.",
      },
      {
        name: "Kadhai Baigan Bharta (V, GF)",
        price: "$20.90",
        description: "Mashed fried eggplant cooked with tomato, onion, herbs and spices.",
        image: "/wp-content/uploads/2025/09/Baigan-Bharta.jpg",
        alt: "Kadhai Baigan Bharta served with fresh cilantro garnish.",
      },
      {
        name: "Pindi Chholey (V, GF)",
        price: "$20.90",
        description: "Your favorite choley cooked in sixteen varieties of Indian spices.",
        image: "/wp-content/uploads/2025/09/xc.jpg",
        alt: "Pindi Chholey in a decorative bowl at Crown Indian Windang.",
      },
      {
        name: "Shaam Savera",
        price: "$22.90",
        description: "Spinach koftas filled with creamy cottage cheese on a bed of velvety tomato gravy.",
        image: "/wp-content/uploads/2025/09/sha.jpg",
        alt: "Shaam Savera spinach koftas in velvety tomato gravy.",
      },
      {
        name: "Paneer Butter Masala (GF)",
        price: "$22.90",
        description: "Fresh cottage cheese cubes cooked in rich tomato gravy finished with cream and butter.",
        image: "/wp-content/uploads/2025/09/Paneer-Butter-Masala.jpg",
        alt: "Paneer Butter Masala in a white bowl.",
      },
      {
        name: "Palak Paneer (GF)",
        price: "$22.90",
        description: "Cottage cheese cubes cooked in rich spinach gravy finished with butter and cream.",
        image: "/wp-content/uploads/2025/09/palk.jpg",
        alt: "Palak Paneer served in a black skillet.",
      },
      {
        name: "Paneer Lababdar (N)",
        price: "$22.90",
        description: "Fresh cottage cheese cubes sauteed with capsicum & onion, cooked in rich cashew tomato gravy finished with cream.",
        image: "/wp-content/uploads/2025/09/Paneer-Lababdar.jpg",
        alt: "Paneer Lababdar served at Crown Indian Cuisine Windang.",
      },
    ],
  },
];

export const TESTIMONIALS = [
  {
    author: "Joshua Adams",
    quote:
      "If you are trying to find delectable Indian dishes, this is the place to be! Crown Indian Cuisine excels in recreating classic Indian meals!",
  },
  {
    author: "Sumita",
    quote:
      "I had recently moved to Australia, and I was struggling to find traditional Indian dishes. Then, I came across Crown Indian, and I never looked back. My favourite place to be!",
  },
  {
    author: "Gurinder",
    quote:
      "The environment at the restaurant is fantastic! I genuinely feel at home with their meals as well as their hosting abilities! I bring all my friends here, and we all love it!",
  },
];

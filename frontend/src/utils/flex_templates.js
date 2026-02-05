export const createResultFlexMessage = (
  skinType,
  confidence,
  recommendations,
) => {
  // Determine color based on skin type
  let headerColor = "#00B900"; // Green (Normal)
  let skinTypeTH = "ผิวธรรมดา";

  if (skinType.toLowerCase().includes("dry")) {
    headerColor = "#F9A825"; // Yellow/Orange
    skinTypeTH = "ผิวแห้ง";
  } else if (skinType.toLowerCase().includes("oily")) {
    headerColor = "#c62828"; // Red (use lower case hex for consistency if needed)
    skinTypeTH = "ผิวมัน";
  }

  // Create recommendation bubbles/boxes
  // Limit to first 3 products to keep message size reasonable
  const productBoxes = recommendations.slice(0, 3).map((product) => ({
    type: "box",
    layout: "vertical",
    margin: "md",
    spacing: "sm",
    contents: [
      {
        type: "image",
        url: product.image_url,
        size: "full",
        aspectMode: "cover",
        aspectRatio: "1:1",
        gravity: "center",
        flex: 1,
        backgroundColor: "#f0f0f0",
        action: {
          type: "uri",
          label: "View Product",
          uri: "https://line.me/R/home", // Placeholder, ideally product link
        },
      },
      {
        type: "box",
        layout: "vertical",
        contents: [
          {
            type: "text",
            text: product.name,
            size: "xs",
            weight: "bold",
            wrap: true,
            maxLines: 2,
          },
          {
            type: "text",
            text: `${product.price} THB`,
            size: "xxs",
            color: "#888888",
          },
        ],
        flex: 2,
      },
    ],
    action: {
      type: "uri",
      label: "View Product",
      uri: "https://line.me/R/home",
    },
  }));

  return {
    type: "flex",
    altText: `ผลวิเคราะห์สภาพผิว: ${skinTypeTH}`,
    contents: {
      type: "bubble",
      size: "kilo",
      header: {
        type: "box",
        layout: "vertical",
        contents: [
          {
            type: "text",
            text: "ผลการวิเคราะห์ผิว",
            weight: "bold",
            color: "#FFFFFF",
            size: "md",
          },
        ],
        backgroundColor: headerColor,
        paddingTop: "15px",
        paddingBottom: "15px",
        paddingStart: "20px",
        paddingEnd: "20px",
      },
      hero: {
        type: "image",
        url: "https://cdn-icons-png.flaticon.com/512/3063/3063822.png", // Generic skin/face icon
        size: "full",
        aspectRatio: "20:13",
        aspectMode: "cover",
      },
      body: {
        type: "box",
        layout: "vertical",
        contents: [
          {
            type: "text",
            text: skinTypeTH,
            weight: "bold",
            size: "xl",
            align: "center",
            margin: "md",
            color: headerColor,
          },
          {
            type: "text",
            text: `ความมั่นใจ Cloud AI: ${confidence}%`,
            size: "xs",
            color: "#aaaaaa",
            align: "center",
            margin: "xs",
          },
          {
            type: "separator",
            margin: "lg",
          },
          {
            type: "text",
            text: "สินค้าแนะนำสำหรับคุณ:",
            weight: "bold",
            size: "sm",
            margin: "lg",
            color: "#333333",
          },
          {
            type: "box",
            layout: "horizontal", // Ensure horizontal layout for product row
            contents: productBoxes,
            spacing: "sm",
            margin: "md",
          },
        ],
      },
      footer: {
        type: "box",
        layout: "vertical",
        spacing: "sm",
        contents: [
          {
            type: "button",
            style: "primary",
            height: "sm",
            action: {
              type: "uri",
              label: "ดูรายละเอียดเพิ่มเติม",
              uri: "https://line.me/R/app/2006778940-27q777L6", // Make sure this LIFF ID is correct or dynamically passed
            },
            color: headerColor,
          },
        ],
        flex: 0,
      },
    },
  };
};

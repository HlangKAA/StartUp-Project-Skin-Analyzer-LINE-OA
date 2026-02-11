export const createResultFlexMessage = (skinType, confidence) => {
  // Skin type mapping
  let skinTypeTH = "ผิวธรรมดา";

  const lowerSkinType = skinType ? skinType.toLowerCase() : "normal";
  if (lowerSkinType.includes("dry")) {
    skinTypeTH = "ผิวแห้ง";
  } else if (lowerSkinType.includes("oily")) {
    skinTypeTH = "ผิวมัน";
  } else if (lowerSkinType.includes("combination")) {
    skinTypeTH = "ผิวผสม";
  }

  // Safe Pink Design - Text Only (No Action Button inside Flex)
  // We will send a separate Text Message for the action to avoid 400 errors.
  return {
    type: "flex",
    altText: `ผลวิเคราะห์: ${skinTypeTH}`,
    contents: {
      type: "bubble",
      body: {
        type: "box",
        layout: "vertical",
        backgroundColor: "#FFF0F5", // Light Pink Background
        contents: [
          // Header
          {
            type: "text",
            text: "ผลการวิเคราะห์ผิว",
            weight: "bold",
            color: "#F48FB1",
            size: "sm",
            align: "center",
          },
          // Skin Type
          {
            type: "text",
            text: skinTypeTH,
            weight: "bold",
            size: "xxl",
            color: "#E91E63", // Pink
            align: "center",
            margin: "md",
          },
          // Confidence
          {
            type: "text",
            text: `ความมั่นใจ: ${parseFloat(confidence || 0).toFixed(2)}%`,
            size: "xs",
            color: "#aaaaaa",
            align: "center",
            margin: "sm",
          },
        ],
      },
    },
  };
};

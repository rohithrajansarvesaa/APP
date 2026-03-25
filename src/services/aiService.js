const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export async function calculateNutrition(foodName) {
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
        throw new Error('Gemini API key is missing. Please add VITE_GEMINI_API_KEY to your .env file.');
    }

    const payload = {
        contents: [
            {
                parts: [
                    {
                        text: `You are a nutrition expert. Provide the estimated nutritional breakdown for the following food item: "${foodName}". 
                        Return ONLY a valid JSON object with the keys "calories", "protein", "carbs", and "fat". 
                        The values must be numbers (integers) representing kcal for calories and grams for the macronutrients. 
                        Do not include any other text, markdown formatting, or explanation. Just the JSON object.`
                    }
                ]
            }
        ],
        generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json"
        }
    };

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!textResponse) {
            throw new Error('Unexpected response format from Gemini');
        }

        return JSON.parse(textResponse);
    } catch (error) {
        console.error("Error calculating nutrition:", error);
        throw error;
    }
}

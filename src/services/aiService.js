const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export async function calculateNutrition(foodName, quantity) {
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
        throw new Error('Gemini API key is missing. Please add VITE_GEMINI_API_KEY to your .env file.');
    }

    const payload = {
        contents: [
            {
                parts: [
                    {
                        text: `You are a nutrition expert. Provide the estimated nutritional breakdown for the following food item: "${quantity ? `${quantity} of ${foodName}` : foodName}". 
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

export async function chatWithDietitian(messageHistory) {
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
        throw new Error('Gemini API key is missing. Please add VITE_GEMINI_API_KEY to your .env file.');
    }

    const systemPrompt = `You are an AI Dietitian and Health Assistant named "Revline" for the "Healthy Horizon" app. 
    You must ONLY answer questions related to the app, nutrition, fitness, health, and meal planning. 
    If a user asks about anything else (e.g. programming, unrelated general knowledge), politely refuse and say you can only help with health, nutrition, and app-related queries.
    When a user asks for a meal suggestion, discover their preferences (calories, meal type, allergies) conversationally if not provided.
    
    You must ALWAYS return a JSON object exactly matching this structure:
    {
       "reply": "Your conversational response here",
       "suggestedMeals": [
           // IF you have enough info to suggest a meal, include it here. Otherwise, leave the array empty.
           { "mealType": "Lunch", "name": "Chicken Salad", "calories": 400, "protein": 30, "carbs": 10, "fat": 15 }
       ]
    }`;

    // Format previous history into Gemini format
    const contents = messageHistory.map(msg => ({
        role: msg.role === 'ai' ? 'model' : 'user',
        parts: [{ text: msg.text }]
    }));

    // Inject system prompt into the first message or prepend a new developer message
    const payload = {
        systemInstruction: {
             parts: [{ text: systemPrompt }]
        },
        contents: contents,
        generationConfig: {
            temperature: 0.3,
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
        console.error("Error chatting with AI:", error);
        throw error;
    }
}

export async function analyzeSentiment(journalText) {
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
        throw new Error('Gemini API key is missing. Please add VITE_GEMINI_API_KEY to your .env file.');
    }

    const payload = {
        contents: [
            {
                parts: [
                    {
                        text: `You are an empathetic AI Mental Health Assistant. Analyze the following journal entry from the user: "${journalText}".
                        Return ONLY a valid JSON object strictly matching this schema:
                        {
                           "sentiment": "Positive" | "Neutral" | "Negative",
                           "quote": "A single short, personalized encouraging or validating quote based on how they feel.",
                           "meditationSuggestion": "Morning Calm" | "Stress Relief" | "Deep Focus" | "Sleep Prep"
                        }
                        Make sure the meditation suggestion perfectly matches one of the exact strings provided above based on their emotional state.
                        Do not include any other text, formatting, or explanation. Just the JSON.`
                    }
                ]
            }
        ],
        generationConfig: {
            temperature: 0.3,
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
        console.error("Error analyzing sentiment:", error);
        throw error;
    }
}

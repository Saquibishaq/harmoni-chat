// const Sentiment = require('sentiment');
// const sentiment = new Sentiment();

// function analyzeMood(sentence) {
//   if (!sentence || typeof sentence !== 'string') {
//     return 'neutral'; // Default fallback
//   }

//   const result = sentiment.analyze(sentence);
//   const score = result.score;

//   if (score > 1) return 'positive';
//   if (score < -1) return 'negative';
//   return 'neutral';
// }

// module.exports = analyzeMood;


const axios = require('axios');

async function analyzeMood(sentence) {
  if (!sentence || typeof sentence !== 'string') {
    return 'neutral';  
  }

  try {
      const response = await axios.post('https://sentimental-2.onrender.com/analyze-sentiment', {
        text: sentence
      });

    return response.data.sentiment || 'neutral';
  } catch (error) {
    console.error('Error calling sentiment microservice:', error.message);
    return 'neutral'; // Safe fallback
  }
}

module.exports = analyzeMood;

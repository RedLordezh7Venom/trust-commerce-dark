
const API_BASE_URLs = {
  DATA_INGESTION: process.env.NEXT_PUBLIC_DATA_INGESTION_URL || 'http://localhost:8001',
  PERCEPTUAL_AI: process.env.NEXT_PUBLIC_PERCEPTUAL_AI_URL || 'http://localhost:5003',
  REVIEW_ANALYZER: process.env.NEXT_PUBLIC_REVIEW_ANALYZER_URL || 'http://localhost:5004',
  SELLER_ANALYZER: process.env.NEXT_PUBLIC_SELLER_ANALYZER_URL || 'http://localhost:5005',
  SWARM_INTELLIGENCE: process.env.NEXT_PUBLIC_SWARM_INTELLIGENCE_URL || 'http://localhost:5001',
  TRUST_LEDGER: process.env.NEXT_PUBLIC_TRUST_LEDGER_URL || 'http://localhost:8004'
};

export const apiService = {
  // Data Ingestion Service
  async ingestProduct(productData: any) {
    try {
      const response = await fetch(`${API_BASE_URLs.DATA_INGESTION}/ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      
      if (!response.ok) {
        throw new Error(`Ingestion failed: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Product ingestion error:', error);
      throw error;
    }
  },

  // Perceptual AI Service
  async analyzeImages(productId: string, images: Array<{url: string, type: string}>) {
    try {
      const analysisRequest = {
        product_id: productId,
        images: images,
        analysis_type: "authenticity_check"
      };

      const response = await fetch(`${API_BASE_URLs.PERCEPTUAL_AI}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(analysisRequest)
      });

      if (!response.ok) {
        throw new Error(`Image analysis failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Image analysis error:', error);
      throw error;
    }
  },

  // Review Analyzer Service
  async analyzeReviews(productId: string, reviews: any[]) {
    try {
      const reviewData = {
        product_id: productId,
        reviews: reviews
      };

      const response = await fetch(`${API_BASE_URLs.REVIEW_ANALYZER}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewData)
      });

      if (!response.ok) {
        throw new Error(`Review analysis failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Review analysis error:', error);
      throw error;
    }
  },

  // Seller Analyzer Service
  async analyzeSeller(sellerData: any) {
    try {
      const response = await fetch(`${API_BASE_URLs.SELLER_ANALYZER}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sellerData)
      });

      if (!response.ok) {
        throw new Error(`Seller analysis failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Seller analysis error:', error);
      throw error;
    }
  },

  // Swarm Intelligence Service
  async performSwarmAnalysis(analysisData: any) {
    try {
      const response = await fetch(`${API_BASE_URLs.SWARM_INTELLIGENCE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: analysisData })
      });

      if (!response.ok) {
        throw new Error(`Swarm analysis failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Swarm analysis error:', error);
      throw error;
    }
  },

  // Trust Ledger Service
  async recordTrustAssessment(assessment: any) {
    try {
      const response = await fetch(`${API_BASE_URLs.TRUST_LEDGER}/record`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assessment)
      });

      if (!response.ok) {
        throw new Error(`Trust ledger recording failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Trust ledger error:', error);
      throw error;
    }
  },

  async getTrustLedger() {
    try {
      const response = await fetch(`${API_BASE_URLs.TRUST_LEDGER}/ledger`);
      
      if (!response.ok) {
        throw new Error(`Trust ledger fetch failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Trust ledger fetch error:', error);
      throw error;
    }
  }
};

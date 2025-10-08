
const API_BASE_URLs = {
<<<<<<< HEAD
  DATA_INGESTION: import.meta.env.VITE_NEXT_PUBLIC_DATA_INGESTION_URL || 'http://localhost:8001',
  PERCEPTUAL_AI: import.meta.env.VITE_NEXT_PUBLIC_PERCEPTUAL_AI_URL || 'http://localhost:5003',
  REVIEW_ANALYZER: import.meta.env.VITE_NEXT_PUBLIC_REVIEW_ANALYZER_URL || 'http://localhost:5004',
  SELLER_ANALYZER: import.meta.env.VITE_NEXT_PUBLIC_SELLER_ANALYZER_URL || 'http://localhost:5005',
  SWARM_INTELLIGENCE: import.meta.env.VITE_NEXT_PUBLIC_SWARM_INTELLIGENCE_URL || 'http://localhost:5001',
  TRUST_LEDGER: import.meta.env.VITE_NEXT_PUBLIC_TRUST_LEDGER_URL || 'http://localhost:8004'
=======
  DATA_INGESTION: 'http://localhost:8001',
  PERCEPTUAL_AI: 'http://localhost:5003',
  REVIEW_ANALYZER: 'http://localhost:5004',
  SELLER_ANALYZER: 'http://localhost:5005',
  SWARM_INTELLIGENCE: 'http://localhost:5001',
  TRUST_LEDGER: 'http://localhost:8004'
>>>>>>> 270d8ba25d93cc97b83ae95b401437c6e2862c57
};

export const apiService = {
  // Data Ingestion Service
  async ingestProduct(productData: any) {
    try {
      const transformedData = {
        seller_id: productData.seller_id,
        product_id: `prod_${Date.now()}`,
        product_name: productData.title,
        quantity: productData.quantity,
        price: productData.price,
        product_image_url: productData.images[0] || ''
      };

      const response = await fetch(`${API_BASE_URLs.DATA_INGESTION}/ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transformedData)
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
  async analyzeImages(productId: string, imageUrl: string) {
    try {
      const analysisRequest = {
        product_id: productId,
        product_image_url: imageUrl,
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
  async analyzeReviews(review: any) {
    try {
      const response = await fetch(`${API_BASE_URLs.REVIEW_ANALYZER}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(review)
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

      const ledger = await response.json();
      
      // Transform the product data to match the frontend's Product type
      if (ledger.products) {
        ledger.products = ledger.products.map((product: any) => ({
          ...product,
          title: product.product_name,
          images: [product.product_image_url]
        }));
      }

      return ledger;
    } catch (error) {
      console.error('Trust ledger fetch error:', error);
      throw error;
    }
  },

  async getProductTrustScore(productData: any) {
    try {
      // Step 1: Ingest Product Data (already done in handleProductCreated)
      const ingestionResponse = await this.ingestProduct(productData);
      const { product_id, seller_id } = ingestionResponse.data;

      // Step 2: Analyze Images
      const imageAnalysisResponse = await this.analyzeImages(product_id, productData.images[0]);

      // Step 3: Analyze Reviews (skipping for new products)
      const reviewAnalysisResponse = { reviews: [] };

      // Step 4: Analyze Seller (using dummy data for now)
      const sellerAnalysisResponse = await this.analyzeSeller({
        seller_id: seller_id,
        seller_name: "Demo Seller", // Placeholder
        account_created_at: new Date().toISOString(),
        first_listing_date: new Date().toISOString(),
        total_orders: 0,
        total_sales: 0,
        metadata: {
          source: "frontend_workflow",
          trust_score: 0.5,
          response_rate: 0.0,
          response_time_hrs: 24.0
        },
        products: [],
        complaints: []
      });

      // Step 5: Swarm Intelligence Analysis
      const swarmAnalysisResponse = await this.performSwarmAnalysis({
        product_id,
        seller_id,
        image_analysis: imageAnalysisResponse,
        review_analysis: reviewAnalysisResponse,
        seller_analysis: sellerAnalysisResponse
      });

      // Step 6: Trust Assessment is recorded by backend services via Kafka.
      // Frontend does not need to explicitly call recordTrustAssessment here.

      return {
        ...productData,
        id: product_id,
        trust_score: typeof swarmAnalysisResponse.fraud_score === 'number' ? (1 - swarmAnalysisResponse.fraud_score) : 0, // Ensure fraud_score is a number, default to 0 if not
        status: 'active',
        created_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting product trust score:', error);
      throw error;
    }
  }
};

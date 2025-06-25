
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Product } from '@/types';
import { apiService } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

interface CreateProductFormProps {
  onProductCreated: (product: Product) => void;
  sellerId: string;
}

const CreateProductForm: React.FC<CreateProductFormProps> = ({ onProductCreated, sellerId }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    quantity: '',
    imageUrl: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const productId = `product_${Date.now()}`;
      const productData = {
        product_id: productId,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        price: parseFloat(formData.price),
        seller_id: sellerId,
        images: formData.imageUrl ? [formData.imageUrl] : []
      };

      // Step 1: Ingest product data
      console.log('Ingesting product data...');
      await apiService.ingestProduct(productData);

      // Step 2: Analyze images if provided
      let imageAnalysis = null;
      if (formData.imageUrl) {
        console.log('Analyzing product images...');
        imageAnalysis = await apiService.analyzeImages(productId, [
          { url: formData.imageUrl, type: 'main' }
        ]);
      }

      // Step 3: Perform swarm analysis
      console.log('Performing swarm intelligence analysis...');
      const swarmData = {
        product_id: productId,
        seller_id: sellerId,
        analyses: {
          perceptual_ai: imageAnalysis || { score: 0.75, confidence: 0.8 },
          review_analysis: { sentiment: 0.8, authenticity: 0.85 },
          seller_analysis: { trust_score: 0.75, risk_factors: [] }
        }
      };

      const swarmResult = await apiService.performSwarmAnalysis(swarmData);

      // Step 4: Record in trust ledger
      console.log('Recording trust assessment...');
      const trustAssessment = {
        transaction_id: `tx_${Date.now()}`,
        product_id: productId,
        seller_id: sellerId,
        trust_score: swarmResult.trust_score || 0.8,
        components: {
          product_authenticity: imageAnalysis?.score || 0.75,
          review_quality: 0.85,
          seller_reputation: 0.75
        },
        timestamp: new Date().toISOString()
      };

      await apiService.recordTrustAssessment(trustAssessment);

      // Create product object
      const newProduct: Product = {
        id: productId,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        seller_id: sellerId,
        images: formData.imageUrl ? [formData.imageUrl] : [],
        trust_score: trustAssessment.trust_score,
        status: trustAssessment.trust_score > 0.7 ? 'verified' : 'flagged',
        created_at: new Date().toISOString()
      };

      onProductCreated(newProduct);

      toast({
        title: "Product Created Successfully",
        description: `Trust Score: ${(trustAssessment.trust_score * 100).toFixed(0)}%`,
      });

      // Reset form
      setFormData({
        title: '',
        description: '',
        category: '',
        price: '',
        quantity: '',
        imageUrl: ''
      });

    } catch (error) {
      console.error('Error creating product:', error);
      toast({
        title: "Error Creating Product",
        description: "Failed to process product through AI analysis pipeline",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-2xl text-white">Create New Product</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="title" className="text-white">Product Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Enter product title"
                className="bg-gray-700 border-gray-600 text-white"
                required
              />
            </div>

            <div>
              <Label htmlFor="description" className="text-white">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Enter product description"
                className="bg-gray-700 border-gray-600 text-white min-h-[100px]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category" className="text-white">Category</Label>
                <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                  <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    <SelectItem value="Electronics">Electronics</SelectItem>
                    <SelectItem value="Clothing">Clothing</SelectItem>
                    <SelectItem value="Home & Garden">Home & Garden</SelectItem>
                    <SelectItem value="Sports">Sports</SelectItem>
                    <SelectItem value="Books">Books</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="price" className="text-white">Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleInputChange('price', e.target.value)}
                  placeholder="0.00"
                  className="bg-gray-700 border-gray-600 text-white"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="quantity" className="text-white">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                value={formData.quantity}
                onChange={(e) => handleInputChange('quantity', e.target.value)}
                placeholder="Enter quantity"
                className="bg-gray-700 border-gray-600 text-white"
                required
              />
            </div>

            <div>
              <Label htmlFor="imageUrl" className="text-white">Product Image URL</Label>
              <Input
                id="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={(e) => handleInputChange('imageUrl', e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              {isSubmitting ? 'Processing through AI Pipeline...' : 'Create Product'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateProductForm;

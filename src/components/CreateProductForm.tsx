
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Product } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { apiService } from '@/services/api';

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
    images: ['']
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.price || !formData.quantity) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const productData = {
        id: `prod_${Date.now()}`,
        title: formData.title,
        description: formData.description,
        category: formData.category || 'Other',
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        seller_id: sellerId,
        images: formData.images.filter(img => img.trim() !== ''),
        status: 'pending' as const,
        created_at: new Date().toISOString()
      };

      // Try to ingest the product through the API
      try {
        await apiService.ingestProduct(productData);
        
        // Try to analyze images if provided
        if (productData.images.length > 0) {
          const imageAnalysis = await apiService.analyzeImages(
            productData.id,
            productData.images.map(url => ({ url, type: 'main' }))
          );
          console.log('Image analysis result:', imageAnalysis);
        }
        
        // Perform swarm analysis
        const swarmResult = await apiService.performSwarmAnalysis({
          product_id: productData.id,
          seller_id: sellerId,
          product_data: productData
        });
        
        // Record in trust ledger
        await apiService.recordTrustAssessment({
          product_id: productData.id,
          seller_id: sellerId,
          trust_score: swarmResult.trust_score || 0.8,
          components: swarmResult.components || {
            product_authenticity: 0.8,
            review_quality: 0.8,
            seller_reputation: 0.8
          },
          timestamp: new Date().toISOString()
        });

        const finalProduct: Product = {
          ...productData,
          trust_score: swarmResult.trust_score || 0.8,
          status: swarmResult.trust_score > 0.7 ? 'verified' : 'flagged'
        };

        onProductCreated(finalProduct);
        
        toast({
          title: "Success!",
          description: "Product created and analyzed successfully",
        });

      } catch (apiError) {
        console.error('API error, creating product locally:', apiError);
        
        // Fallback to local creation if API fails
        const fallbackProduct: Product = {
          ...productData,
          trust_score: 0.75,
          status: 'verified'
        };
        
        onProductCreated(fallbackProduct);
        
        toast({
          title: "Product Created",
          description: "Product created successfully (API unavailable)",
        });
      }

      // Reset form
      setFormData({
        title: '',
        description: '',
        category: '',
        price: '',
        quantity: '',
        images: ['']
      });

    } catch (error) {
      console.error('Error creating product:', error);
      toast({
        title: "Error",
        description: "Failed to create product",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...formData.images];
    newImages[index] = value;
    setFormData(prev => ({ ...prev, images: newImages }));
  };

  const addImageField = () => {
    setFormData(prev => ({ ...prev, images: [...prev.images, ''] }));
  };

  const removeImageField = (index: number) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, images: newImages }));
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-2xl text-white">Create New Product</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="title" className="text-white">Product Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter product title"
                  className="bg-gray-700 border-gray-600 text-white"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="category" className="text-white">Category</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Electronics">Electronics</SelectItem>
                    <SelectItem value="Clothing">Clothing</SelectItem>
                    <SelectItem value="Home">Home</SelectItem>
                    <SelectItem value="Sports">Sports</SelectItem>
                    <SelectItem value="Books">Books</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description" className="text-white">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe your product"
                className="bg-gray-700 border-gray-600 text-white"
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="price" className="text-white">Price ($) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="0.00"
                  className="bg-gray-700 border-gray-600 text-white"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="quantity" className="text-white">Quantity *</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                  placeholder="1"
                  className="bg-gray-700 border-gray-600 text-white"
                  required
                />
              </div>
            </div>

            <div>
              <Label className="text-white">Product Images (URLs)</Label>
              {formData.images.map((image, index) => (
                <div key={index} className="flex space-x-2 mt-2">
                  <Input
                    value={image}
                    onChange={(e) => handleImageChange(index, e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                  {formData.images.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => removeImageField(index)}
                      className="border-gray-600 text-gray-300 hover:bg-gray-700"
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={addImageField}
                className="mt-2 border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                Add Another Image
              </Button>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              {isSubmitting ? 'Creating Product...' : 'Create Product'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateProductForm;

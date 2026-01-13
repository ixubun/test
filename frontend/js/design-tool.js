// Design Tool for ixubuN Studio

class DesignTool {
    constructor(canvasId) {
        this.canvas = new fabric.Canvas(canvasId, {
            backgroundColor: '#f8f8f8',
            preserveObjectStacking: true
        });
        
        this.selectedObject = null;
        this.productType = 't-shirt';
        this.productColor = '#FFFFFF';
        
        this.initEventListeners();
        this.loadDesignTemplates();
    }
    
    initEventListeners() {
        // Text tool
        document.getElementById('add-text-btn')?.addEventListener('click', () => this.addText());
        
        // Image upload
        document.getElementById('image-upload')?.addEventListener('change', (e) => this.uploadImage(e));
        
        // Color picker for text
        document.getElementById('text-color')?.addEventListener('change', (e) => this.changeTextColor(e.target.value));
        
        // Font size
        document.getElementById('font-size')?.addEventListener('input', (e) => this.changeFontSize(e.target.value));
        
        // Product color selection
        document.querySelectorAll('.product-color-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const color = e.target.getAttribute('data-color');
                this.changeProductColor(color);
                
                // Update active state
                document.querySelectorAll('.product-color-option').forEach(opt => {
                    opt.classList.remove('active');
                });
                e.target.classList.add('active');
            });
        });
        
        // Product type selection
        document.querySelectorAll('.product-type-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const type = e.target.getAttribute('data-type');
                this.changeProductType(type);
                
                // Update active state
                document.querySelectorAll('.product-type-option').forEach(opt => {
                    opt.classList.remove('active');
                });
                e.target.classList.add('active');
            });
        });
        
        // Save design
        document.getElementById('save-design-btn')?.addEventListener('click', () => this.saveDesign());
        
        // Clear canvas
        document.getElementById('clear-canvas-btn')?.addEventListener('click', () => this.clearCanvas());
        
        // Canvas event listeners
        this.canvas.on('selection:created', (e) => this.onObjectSelected(e));
        this.canvas.on('selection:updated', (e) => this.onObjectSelected(e));
        this.canvas.on('selection:cleared', () => this.onObjectDeselected());
    }
    
    loadDesignTemplates() {
        // In a real implementation, this would fetch from API
        const templates = [
            { id: 1, name: "Họa tiết trừu tượng", category: "abstract", url: "assets/designs/abstract1.png" },
            { id: 2, name: "Logo ixubuN", category: "logo", url: "assets/designs/logo.png" },
            { id: 3, name: "Hình động vật", category: "animal", url: "assets/designs/animal1.png" },
            { id: 4, name: "Họa tiết Scandinavian", category: "pattern", url: "assets/designs/scandi1.png" },
            { id: 5, name: "Chữ cách điệu", category: "text", url: "assets/designs/text1.png" }
        ];
        
        const container = document.getElementById('design-templates');
        if (!container) return;
        
        templates.forEach(template => {
            const templateElement = document.createElement('div');
            templateElement.className = 'design-template';
            templateElement.innerHTML = `
                <img src="${template.url}" alt="${template.name}" data-url="${template.url}">
                <p>${template.name}</p>
            `;
            
            templateElement.addEventListener('click', () => {
                this.addTemplateToCanvas(template.url);
            });
            
            container.appendChild(templateElement);
        });
    }
    
    addText() {
        const textInput = document.getElementById('text-input');
        const text = textInput.value.trim();
        
        if (!text) {
            alert('Vui lòng nhập văn bản');
            return;
        }
        
        const textObject = new fabric.Textbox(text, {
            left: this.canvas.width / 2 - 50,
            top: this.canvas.height / 2 - 25,
            width: 150,
            fontSize: 24,
            fill: document.getElementById('text-color')?.value || '#000000',
            fontFamily: 'Montserrat',
            textAlign: 'center'
        });
        
        this.canvas.add(textObject);
        this.canvas.setActiveObject(textObject);
        this.canvas.requestRenderAll();
        
        textInput.value = '';
    }
    
    uploadImage(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        if (!file.type.match('image.*')) {
            alert('Vui lòng chọn file hình ảnh');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            fabric.Image.fromURL(e.target.result, (img) => {
                img.scaleToWidth(150);
                img.set({
                    left: this.canvas.width / 2 - 75,
                    top: this.canvas.height / 2 - 75
                });
                
                this.canvas.add(img);
                this.canvas.setActiveObject(img);
                this.canvas.requestRenderAll();
            });
        };
        reader.readAsDataURL(file);
    }
    
    addTemplateToCanvas(templateUrl) {
        fabric.Image.fromURL(templateUrl, (img) => {
            img.scaleToWidth(150);
            img.set({
                left: this.canvas.width / 2 - 75,
                top: this.canvas.height / 2 - 75
            });
            
            this.canvas.add(img);
            this.canvas.setActiveObject(img);
            this.canvas.requestRenderAll();
        });
    }
    
    changeTextColor(color) {
        if (this.selectedObject && this.selectedObject.type === 'textbox') {
            this.selectedObject.set('fill', color);
            this.canvas.requestRenderAll();
        }
    }
    
    changeFontSize(size) {
        if (this.selectedObject && this.selectedObject.type === 'textbox') {
            this.selectedObject.set('fontSize', parseInt(size));
            this.canvas.requestRenderAll();
        }
    }
    
    changeProductColor(color) {
        this.productColor = color;
        this.updateProductBackground();
    }
    
    changeProductType(type) {
        this.productType = type;
        this.updateProductBackground();
    }
    
    updateProductBackground() {
        // In a real implementation, this would update the canvas background
        // with the appropriate product image based on type and color
        console.log(`Updating product to: ${this.productType}, color: ${this.productColor}`);
        
        // For demo, just change the canvas background color
        this.canvas.setBackgroundColor(this.productColor, this.canvas.renderAll.bind(this.canvas));
    }
    
    onObjectSelected(e) {
        this.selectedObject = e.selected[0];
        
        // Update controls based on selected object type
        if (this.selectedObject.type === 'textbox') {
            document.getElementById('text-color').value = this.selectedObject.fill;
            document.getElementById('font-size').value = this.selectedObject.fontSize;
            
            // Show text controls
            document.getElementById('text-controls').style.display = 'block';
        } else {
            // Hide text controls for non-text objects
            document.getElementById('text-controls').style.display = 'none';
        }
        
        // Show object controls
        document.getElementById('object-controls').style.display = 'block';
    }
    
    onObjectDeselected() {
        this.selectedObject = null;
        document.getElementById('object-controls').style.display = 'none';
        document.getElementById('text-controls').style.display = 'none';
    }
    
    deleteSelectedObject() {
        if (this.selectedObject) {
            this.canvas.remove(this.selectedObject);
            this.canvas.discardActiveObject();
            this.canvas.requestRenderAll();
            this.onObjectDeselected();
        }
    }
    
    clearCanvas() {
        if (confirm('Bạn có chắc chắn muốn xóa toàn bộ thiết kế?')) {
            this.canvas.clear();
            this.updateProductBackground();
        }
    }
    
    saveDesign() {
        const designData = {
            productType: this.productType,
            productColor: this.productColor,
            objects: this.canvas.toJSON(),
            preview: this.canvas.toDataURL()
        };
        
        // Save to localStorage for demo
        localStorage.setItem('ixubun-last-design', JSON.stringify(designData));
        
        alert('Thiết kế đã được lưu! Trong phiên bản đầy đủ, bạn có thể thêm vào giỏ hàng hoặc tiếp tục chỉnh sửa.');
        
        // In a real implementation, this would:
        // 1. Save to server
        // 2. Add to cart
        // 3. Redirect to checkout or show success message
    }
}

// Initialize design tool when page loads
document.addEventListener('DOMContentLoaded', function() {
    const designCanvas = document.getElementById('design-canvas');
    if (designCanvas) {
        window.designTool = new DesignTool('design-canvas');
        
        // Initialize with a t-shirt
        window.designTool.changeProductType('t-shirt');
        window.designTool.changeProductColor('#FFFFFF');
        
        // Add sample text
        const sampleText = new fabric.Textbox('ixubuN Studio', {
            left: 250,
            top: 200,
            width: 200,
            fontSize: 30,
            fill: '#FF6B6B',
            fontFamily: 'Montserrat',
            fontWeight: 'bold',
            textAlign: 'center'
        });
        
        window.designTool.canvas.add(sampleText);
        window.designTool.canvas.requestRenderAll();
    }
    
    // Add event listener for delete button
    document.getElementById('delete-object-btn')?.addEventListener('click', () => {
        if (window.designTool) {
            window.designTool.deleteSelectedObject();
        }
    });
});
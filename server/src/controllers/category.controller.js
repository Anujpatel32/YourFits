const CategoryModel = require('../models/category.model');

class CategoryController {
  static async getAll(req, res, next) {
    try {
      const categories = await CategoryModel.getAll();

      // Build hierarchical tree
      const categoryMap = {};
      categories.forEach(cat => {
        categoryMap[cat.id] = { ...cat, children: [] };
      });

      const categoryTree = [];
      categories.forEach(cat => {
        if (cat.parent_id) {
          if (categoryMap[cat.parent_id]) {
            categoryMap[cat.parent_id].children.push(categoryMap[cat.id]);
          }
        } else {
          categoryTree.push(categoryMap[cat.id]);
        }
      });

      res.status(200).json({
        success: true,
        categories: categoryTree
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = CategoryController;

const LivestreamModel = require('../models/livestream.model');

class LivestreamController {
  static async getAll(req, res, next) {
    try {
      const livestreams = await LivestreamModel.getAll();
      res.status(200).json({
        success: true,
        count: livestreams.length,
        livestreams
      });
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const livestream = await LivestreamModel.findById(id);
      
      if (!livestream) {
        return res.status(404).json({
          success: false,
          message: 'Livestream not found.'
        });
      }

      // Fetch associated products & messages
      const products = await LivestreamModel.getProducts(id);
      const messages = await LivestreamModel.getMessages(id);
      const pinnedProduct = await LivestreamModel.getPinnedProduct(id);

      res.status(200).json({
        success: true,
        livestream,
        products,
        pinnedProduct,
        messages
      });
    } catch (error) {
      next(error);
    }
  }

  static async getProducts(req, res, next) {
    try {
      const { id } = req.params;
      const products = await LivestreamModel.getProducts(id);
      res.status(200).json({
        success: true,
        products
      });
    } catch (error) {
      next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const { title, description, hostName, videoUrl, scheduledAt, productIds } = req.body;
      
      if (!title || !hostName || !videoUrl) {
        return res.status(400).json({
          success: false,
          message: 'Title, hostName, and videoUrl are required.'
        });
      }

      const id = await LivestreamModel.create({
        title,
        description,
        hostName,
        videoUrl,
        scheduledAt
      });

      // Link product IDs if provided
      if (Array.isArray(productIds) && productIds.length > 0) {
        for (const productId of productIds) {
          await LivestreamModel.associateProduct(id, productId);
        }
      }

      const newStream = await LivestreamModel.findById(id);

      res.status(201).json({
        success: true,
        message: 'Livestream created successfully.',
        livestream: newStream
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['scheduled', 'live', 'ended'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status. Must be scheduled, live, or ended.'
        });
      }

      const updated = await LivestreamModel.updateStatus(id, status);
      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'Livestream not found or status not changed.'
        });
      }

      res.status(200).json({
        success: true,
        message: `Livestream status updated to ${status}.`
      });
    } catch (error) {
      next(error);
    }
  }

  static async pinProduct(req, res, next) {
    try {
      const { id } = req.params;
      const { productId } = req.body;

      if (!productId) {
        return res.status(400).json({
          success: false,
          message: 'productId is required.'
        });
      }

      const updated = await LivestreamModel.pinProduct(id, productId);
      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'Livestream or product mapping not found.'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Product pinned successfully.'
      });
    } catch (error) {
      next(error);
    }
  }

  static async unpinProduct(req, res, next) {
    try {
      const { id } = req.params;
      await LivestreamModel.unpinAll(id);

      res.status(200).json({
        success: true,
        message: 'All products unpinned successfully.'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = LivestreamController;

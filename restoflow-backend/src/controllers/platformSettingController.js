const platformSettingService = require('../services/platformSettingService');

const getSettings = async (req, res, next) => {
  try {
    const settings = await platformSettingService.getCommissionSetting();
    res.status(200).json({ success: true, settings });
  } catch (error) {
    next(error);
  }
};

const updateCommission = async (req, res, next) => {
  try {
    const settings = await platformSettingService.updateCommissionRate(
      req.body.commissionRate
    );
    res.status(200).json({
      success: true,
      message: 'Taux de commission mis à jour',
      settings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSettings, updateCommission };

const PlatformSetting = require('../models/PlatformSetting');

const DEFAULT_COMMISSION_RATE = 12;

const getCommissionSetting = async () => {
  const setting = await PlatformSetting.findOne({ key: 'platform' });
  return {
    commissionRate: setting?.commissionRate ?? DEFAULT_COMMISSION_RATE,
  };
};

const updateCommissionRate = async (commissionRate) => {
  if (
    commissionRate === null ||
    commissionRate === '' ||
    typeof commissionRate === 'boolean'
  ) {
    const err = new Error('Le taux de commission doit être un nombre');
    err.statusCode = 400;
    throw err;
  }

  const numericRate = Number(commissionRate);
  if (
    !Number.isFinite(numericRate) ||
    numericRate < 0 ||
    numericRate > 100
  ) {
    const err = new Error('Le taux de commission doit être compris entre 0 et 100');
    err.statusCode = 400;
    throw err;
  }

  const setting = await PlatformSetting.findOneAndUpdate(
    { key: 'platform' },
    { $set: { commissionRate: Number(commissionRate) } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return { commissionRate: setting.commissionRate };
};

module.exports = {
  getCommissionSetting,
  updateCommissionRate,
};

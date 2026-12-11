import { UmrahPackage } from "../models/umrahPackage.model.js";
import { UmrahPackagePricing } from "../models/umrahPackagePricing.model.js";
import { UmrahGroup } from "../models/umrahGroup.model.js";

/**
 * Synchronizes package count and minimum sharing price for an Umrah Group
 * @param {string|mongoose.Types.ObjectId} groupId 
 */
export const syncUmrahGroupStats = async (groupId) => {
  if (!groupId) return;

  try {
    const [packagesCount, lowestPricing] = await Promise.all([
      UmrahPackage.countDocuments({ umrahGroup: groupId }),
      UmrahPackagePricing.findOne({ umrahGroup: groupId, isAvailable: true })
        .sort({ sharingPrice: 1 })
        .select("sharingPrice")
        .lean(),
    ]);

    const minSharingPrice = lowestPricing ? lowestPricing.sharingPrice : 0;

    await UmrahGroup.findByIdAndUpdate(groupId, {
      packagesCount,
      minSharingPrice,
    });
  } catch (error) {
    console.error(`Error syncing stats for Umrah Group ${groupId}:`, error);
  }
};


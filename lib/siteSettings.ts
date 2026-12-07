import { client } from '@/sanity/lib/client';
import { cache } from 'react';
import type { SiteSettings } from '@/types/siteSettings';

const query = `
    *[
      _type == "siteSettings" &&
      _id == "siteSettings"
    ][0] {
      general {
        siteName,
        siteUrl,
        businessName,
        address,
        phone,
        businessHours
      },

      orderDelivery {
        deliveryFee,
        depositAccount,
        pickupAddress,
        pickupHours
      },

      seo {
        title,
        description,
        keywords,
        ogImage
      },

      thirdParty {
        siteVerifications,
        gtm
      }
    }
  `;

export const getSiteSettings = cache(async (): Promise<SiteSettings | null> => {
  const data = client.fetch<SiteSettings | null>(
    query,
    {},
    {
      next: {
        revalidate: 60,
        tags: ['siteSettings'],
      },
    },
  );

  return data;
});

export const SINGLETONS_QUERY = `*[_id in ["siteSettings", "homePage", "aboutPage", "contactPage"]]{_id, ..., "logoUrl": logo.asset->url, "mohapLogoUrl": mohapLogo.asset->url, "ogImageEnUrl": ogImageEn.asset->url, "ogImageArUrl": ogImageAr.asset->url, "heroImageUrl": heroImage.asset->url, "storyImageUrl": storyImage.asset->url, "foundersImageUrl": foundersImage.asset->url, "contactImageUrl": contactImage.asset->url, "standOutBackgroundUrl": standOutBackground.asset->url, "testimonialDefaultImageUrl": testimonialDefaultImage.asset->url, "statsItems": statsItems[]{..., "imageUrl": image.asset->url}, "standOutItems": standOutItems[]{..., "imageUrl": image.asset->url}, "faqItems": faqItems[]{..., "imageUrl": image.asset->url}, "testimonials": testimonials[]{..., "imageUrl": image.asset->url}, "carePillars": carePillars[]{..., "imageUrl": image.asset->url}, "discountPartners": discountPartners[]{..., "imageUrl": image.asset->url}, "offers": offers[]{..., "imageUrl": image.asset->url}, "highlights": highlights[]{..., "imageUrl": image.asset->url}, "accreditations": accreditations[]{..., "imageUrl": image.asset->url}, "branchDetails": branchDetails[]{..., "imageUrl": image.asset->url}, "gallery": gallery[]{..., "imageUrl": asset->url}}`

export const DOCTORS_QUERY = `*[_type == "doctor" && isActive != false] | order(displayOrder asc) {
  _id,
  "slug": slug.current,
  nameEn,
  nameAr,
  specialtyEn,
  specialtyAr,
  noteEn,
  noteAr,
  "image": coalesce(image.asset->url, ""),
  qualificationsEn,
  qualificationsAr,
  bioEn,
  bioAr,
  sourceUrl,
  displayOrder,
  seo
}`

export const DOCTOR_BY_SLUG_QUERY = `*[_type == "doctor" && slug.current == $slug][0] {
  _id,
  "slug": slug.current,
  nameEn,
  nameAr,
  specialtyEn,
  specialtyAr,
  noteEn,
  noteAr,
  "image": coalesce(image.asset->url, ""),
  qualificationsEn,
  qualificationsAr,
  bioEn,
  bioAr,
  sourceUrl,
  seo
}`

export const BLOG_POSTS_QUERY = `*[_type == "post" && isActive != false && defined(slug.current)] | order(date desc) {
  _id,
  "slug": slug.current,
  titleEn,
  titleAr,
  date,
  categories,
  categoriesAr,
  excerptEn,
  excerptAr,
  "featuredImage": coalesce(featuredImage.asset->url, ""),
  rawHtmlEn,
  rawHtmlAr,
  bodyEn[]{..., children[]{..., marks[]}},
  bodyAr[]{..., children[]{..., marks[]}},
  seo,
  officialPostId,
  sourceUrl
}`

export const BLOG_POST_BY_SLUG_QUERY = `*[_type == "post" && isActive != false && slug.current == $slug][0] {
  _id,
  "slug": slug.current,
  titleEn,
  titleAr,
  date,
  categories,
  categoriesAr,
  excerptEn,
  excerptAr,
  "featuredImage": coalesce(featuredImage.asset->url, ""),
  rawHtmlEn,
  rawHtmlAr,
  bodyEn[]{..., children[]{..., marks[]}},
  bodyAr[]{..., children[]{..., marks[]}},
  seo,
  officialPostId,
  sourceUrl
}`

export const SERVICES_QUERY = `*[_type == "service" && isActive != false] | order(displayOrder asc) {
  _id,
  key,
  index,
  "slug": slug.current,
  route,
  titleEn,
  titleAr,
  kickerEn,
  kickerAr,
  descriptionEn,
  descriptionAr,
  introEn,
  introAr,
  nextEn,
  nextAr,
  bulletsEn,
  bulletsAr,
  "image": coalesce(image.asset->url, ""),
  meta,
  seo,
  displayOrder
}`

export const SERVICE_BY_KEY_QUERY = `*[_type == "service" && isActive != false && (key == $key || slug.current == $key)][0] {
  _id,
  key,
  index,
  "slug": slug.current,
  route,
  titleEn,
  titleAr,
  kickerEn,
  kickerAr,
  descriptionEn,
  descriptionAr,
  introEn,
  introAr,
  nextEn,
  nextAr,
  bulletsEn,
  bulletsAr,
  "image": coalesce(image.asset->url, ""),
  meta,
  seo,
  displayOrder
}`

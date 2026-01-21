export const createSlug = (entity: {
  type?: string;
  tagId?: string;
  name?: string;
  id: string;
  [key: string]: any;
}): string => {
  // For livestock: type-tagId (e.g., cattle-gre-012)
  if (entity.type && entity.tagId) {
    return `${entity.type}-${entity.tagId}`
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  }
  
  // For inventory: name-idShort (e.g., cattle-feed-cmkfn4jd)
  if (entity.name) {
    return `${entity.name}-${entity.id.substring(0, 8)}`
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  }
  
  // Fallback: type-idShort or id only
  return entity.type 
    ? `${entity.type}-${entity.id.substring(0, 8)}`
    : entity.id.substring(0, 8);
};
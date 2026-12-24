import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
// Ruta relativa: drizzle-kit carga este archivo fuera de Next.js.
import {
  currencies,
  operationTypes,
  propertyTypes,
  userRoles,
} from "../../types/domain";

export const userRoleEnum = pgEnum("user_role", userRoles);
export const operationTypeEnum = pgEnum("operation_type", operationTypes);
export const propertyTypeEnum = pgEnum("property_type", propertyTypes);
export const currencyEnum = pgEnum("currency", currencies);

const createdAt = timestamp("created_at", { withTimezone: true })
  .notNull()
  .defaultNow();

const updatedAt = timestamp("updated_at", { withTimezone: true })
  .notNull()
  .defaultNow()
  .$onUpdate(() => new Date());

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: userRoleEnum("role").notNull().default("USER"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt,
    updatedAt,
  },
  (table) => [
    // Único sin distinguir mayúsculas de minúsculas.
    uniqueIndex("users_email_unique").on(sql`lower(${table.email})`),
  ],
);

export const properties = pgTable(
  "properties",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    operation: operationTypeEnum("operation").notNull(),
    type: propertyTypeEnum("type").notNull(),
    price: numeric("price", {
      precision: 14,
      scale: 2,
      mode: "number",
    }).notNull(),
    currency: currencyEnum("currency").notNull().default("USD"),
    // Opcionales: no corresponden a todos los tipos de propiedad.
    usableArea: numeric("usable_area", {
      precision: 12,
      scale: 2,
      mode: "number",
    }),
    totalArea: numeric("total_area", {
      precision: 12,
      scale: 2,
      mode: "number",
    }),
    bedrooms: integer("bedrooms"),
    bathrooms: integer("bathrooms"),
    parkingSpaces: integer("parking_spaces"),
    ageInYears: integer("age_in_years"),
    address: text("address").notNull(),
    district: text("district").notNull(),
    province: text("province").notNull(),
    department: text("department").notNull(),
    isPublished: boolean("is_published").notNull().default(false),
    isFeatured: boolean("is_featured").notNull().default(false),
    createdAt,
    updatedAt,
  },
  (table) => [
    // Catálogo público: propiedades publicadas, más recientes primero.
    index("properties_published_created_at_index")
      .on(table.createdAt.desc().nullsFirst())
      .where(sql`${table.isPublished}`),
    check("properties_price_positive", sql`${table.price} > 0`),
    check("properties_usable_area_positive", sql`${table.usableArea} > 0`),
    check("properties_total_area_positive", sql`${table.totalArea} > 0`),
    check("properties_bedrooms_not_negative", sql`${table.bedrooms} >= 0`),
    check("properties_bathrooms_not_negative", sql`${table.bathrooms} >= 0`),
    check(
      "properties_parking_spaces_not_negative",
      sql`${table.parkingSpaces} >= 0`,
    ),
    check("properties_age_not_negative", sql`${table.ageInYears} >= 0`),
  ],
);

export const propertyImages = pgTable(
  "property_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    publicId: text("public_id").notNull().unique(),
    position: integer("position").notNull(),
    isPrimary: boolean("is_primary").notNull().default(false),
    createdAt,
  },
  (table) => [
    index("property_images_property_id_index").on(table.propertyId),
    uniqueIndex("property_images_one_primary_per_property")
      .on(table.propertyId)
      .where(sql`${table.isPrimary}`),
    check("property_images_position_not_negative", sql`${table.position} >= 0`),
  ],
);

export const features = pgTable(
  "features",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
  },
  (table) => [uniqueIndex("features_name_unique").on(sql`lower(${table.name})`)],
);

export const propertyFeatures = pgTable(
  "property_features",
  {
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    featureId: uuid("feature_id")
      .notNull()
      .references(() => features.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.propertyId, table.featureId] }),
    index("property_features_feature_id_index").on(table.featureId),
  ],
);

export const favorites = pgTable(
  "favorites",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    createdAt,
  },
  (table) => [
    // La clave primaria impide favoritos duplicados.
    primaryKey({ columns: [table.userId, table.propertyId] }),
    index("favorites_property_id_index").on(table.propertyId),
  ],
);

export const inquiries = pgTable(
  "inquiries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // "restrict" evita perder consultas al eliminar una propiedad.
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "restrict" }),
    // Nulo cuando consulta un visitante.
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    message: text("message").notNull(),
    createdAt,
  },
  (table) => [
    index("inquiries_property_id_index").on(table.propertyId),
    index("inquiries_user_id_index").on(table.userId),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  favorites: many(favorites),
  inquiries: many(inquiries),
}));

export const propertiesRelations = relations(properties, ({ many }) => ({
  images: many(propertyImages),
  propertyFeatures: many(propertyFeatures),
  favorites: many(favorites),
  inquiries: many(inquiries),
}));

export const propertyImagesRelations = relations(propertyImages, ({ one }) => ({
  property: one(properties, {
    fields: [propertyImages.propertyId],
    references: [properties.id],
  }),
}));

export const featuresRelations = relations(features, ({ many }) => ({
  propertyFeatures: many(propertyFeatures),
}));

export const propertyFeaturesRelations = relations(
  propertyFeatures,
  ({ one }) => ({
    property: one(properties, {
      fields: [propertyFeatures.propertyId],
      references: [properties.id],
    }),
    feature: one(features, {
      fields: [propertyFeatures.featureId],
      references: [features.id],
    }),
  }),
);

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, { fields: [favorites.userId], references: [users.id] }),
  property: one(properties, {
    fields: [favorites.propertyId],
    references: [properties.id],
  }),
}));

export const inquiriesRelations = relations(inquiries, ({ one }) => ({
  property: one(properties, {
    fields: [inquiries.propertyId],
    references: [properties.id],
  }),
  user: one(users, { fields: [inquiries.userId], references: [users.id] }),
}));

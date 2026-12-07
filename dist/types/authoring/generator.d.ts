import { z } from 'zod';
export declare const DOMAIN_OBJECT_DATA_TYPES: readonly ["STRING", "NUMBER", "DATE", "BOOLEAN", "REF"];
export declare const DOMAIN_GENERATOR_STEP_TYPES: readonly ["createDomainObjects", "seedDomainRows"];
export declare const DOMAIN_GENERATOR_LIMITS: Readonly<{
    maxCodenameLength: 160;
    maxKeyLength: 160;
    maxLocalizedNameLength: 240;
    maxComponentCount: 256;
    maxObjectCount: 256;
    maxSeedRowCount: 2000;
    maxStepCount: 256;
    maxDependencies: 128;
    maxDataDepth: 16;
    maxDataNodes: 4096;
    maxArrayLength: 256;
    maxObjectProperties: 256;
    maxDataKeyLength: 128;
    maxDataStringLength: 8192;
    maxDomainObjectsBytes: number;
    maxSeedRowsBytes: number;
}>;
export type DomainObjectDataType = (typeof DOMAIN_OBJECT_DATA_TYPES)[number];
export type DomainGeneratorStepType = (typeof DOMAIN_GENERATOR_STEP_TYPES)[number];
export declare const domainObjectReferenceSchema: z.ZodObject<{
    kind: z.ZodEnum<{
        object: "object";
        enumeration: "enumeration";
    }>;
    codename: z.ZodString;
}, z.core.$strict>;
export declare const domainObjectDefinitionSchema: z.ZodObject<{
    codename: z.ZodString;
    name: z.ZodObject<{
        en: z.ZodString;
        ru: z.ZodString;
    }, z.core.$strict>;
    components: z.ZodArray<z.ZodObject<{
        codename: z.ZodString;
        dataType: z.ZodEnum<{
            STRING: "STRING";
            NUMBER: "NUMBER";
            DATE: "DATE";
            BOOLEAN: "BOOLEAN";
            REF: "REF";
        }>;
        scale: z.ZodOptional<z.ZodNumber>;
        required: z.ZodOptional<z.ZodBoolean>;
        serverOwned: z.ZodOptional<z.ZodBoolean>;
        ref: z.ZodOptional<z.ZodObject<{
            kind: z.ZodEnum<{
                object: "object";
                enumeration: "enumeration";
            }>;
            codename: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export declare const createDomainObjectsParamsSchema: z.ZodObject<{
    objects: z.ZodArray<z.ZodObject<{
        codename: z.ZodString;
        name: z.ZodObject<{
            en: z.ZodString;
            ru: z.ZodString;
        }, z.core.$strict>;
        components: z.ZodArray<z.ZodObject<{
            codename: z.ZodString;
            dataType: z.ZodEnum<{
                STRING: "STRING";
                NUMBER: "NUMBER";
                DATE: "DATE";
                BOOLEAN: "BOOLEAN";
                REF: "REF";
            }>;
            scale: z.ZodOptional<z.ZodNumber>;
            required: z.ZodOptional<z.ZodBoolean>;
            serverOwned: z.ZodOptional<z.ZodBoolean>;
            ref: z.ZodOptional<z.ZodObject<{
                kind: z.ZodEnum<{
                    object: "object";
                    enumeration: "enumeration";
                }>;
                codename: z.ZodString;
            }, z.core.$strict>>;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type DomainObjectDefinition = z.infer<typeof domainObjectDefinitionSchema>;
export type CreateDomainObjectsParams = z.infer<typeof createDomainObjectsParamsSchema>;
export declare const domainObjectRowReferenceSchema: z.ZodObject<{
    $objectRef: z.ZodObject<{
        objectCodename: z.ZodString;
        key: z.ZodString;
    }, z.core.$strict>;
}, z.core.$strict>;
export type DomainObjectRowReference = z.infer<typeof domainObjectRowReferenceSchema>;
export type DomainSeedRowDataValue = string | number | boolean | null | DomainObjectRowReference | DomainSeedRowDataValue[] | {
    [key: string]: DomainSeedRowDataValue;
};
export type DomainSeedRowData = {
    [key: string]: DomainSeedRowDataValue;
};
export declare const domainSeedRowDataSchema: z.ZodPipe<z.ZodUnknown, z.ZodTransform<DomainSeedRowData, unknown>>;
export declare const domainSeedRowSchema: z.ZodObject<{
    objectCodename: z.ZodString;
    key: z.ZodString;
    data: z.ZodPipe<z.ZodUnknown, z.ZodTransform<DomainSeedRowData, unknown>>;
}, z.core.$strict>;
export type DomainSeedRow = z.infer<typeof domainSeedRowSchema>;
export declare const seedDomainRowsParamsSchema: z.ZodObject<{
    rows: z.ZodArray<z.ZodObject<{
        objectCodename: z.ZodString;
        key: z.ZodString;
        data: z.ZodPipe<z.ZodUnknown, z.ZodTransform<DomainSeedRowData, unknown>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type SeedDomainRowsParams = z.infer<typeof seedDomainRowsParamsSchema>;
export declare const createDomainObjectsStepSchema: z.ZodObject<{
    id: z.ZodLiteral<"createDomainObjects">;
    type: z.ZodLiteral<"createDomainObjects">;
    dependsOn: z.ZodOptional<z.ZodArray<z.ZodString>>;
    params: z.ZodObject<{
        objects: z.ZodArray<z.ZodObject<{
            codename: z.ZodString;
            name: z.ZodObject<{
                en: z.ZodString;
                ru: z.ZodString;
            }, z.core.$strict>;
            components: z.ZodArray<z.ZodObject<{
                codename: z.ZodString;
                dataType: z.ZodEnum<{
                    STRING: "STRING";
                    NUMBER: "NUMBER";
                    DATE: "DATE";
                    BOOLEAN: "BOOLEAN";
                    REF: "REF";
                }>;
                scale: z.ZodOptional<z.ZodNumber>;
                required: z.ZodOptional<z.ZodBoolean>;
                serverOwned: z.ZodOptional<z.ZodBoolean>;
                ref: z.ZodOptional<z.ZodObject<{
                    kind: z.ZodEnum<{
                        object: "object";
                        enumeration: "enumeration";
                    }>;
                    codename: z.ZodString;
                }, z.core.$strict>>;
            }, z.core.$strict>>;
        }, z.core.$strict>>;
    }, z.core.$strict>;
}, z.core.$strict>;
export declare const seedDomainRowsStepSchema: z.ZodObject<{
    id: z.ZodLiteral<"seedDomainRows">;
    type: z.ZodLiteral<"seedDomainRows">;
    dependsOn: z.ZodOptional<z.ZodArray<z.ZodString>>;
    params: z.ZodObject<{
        rows: z.ZodArray<z.ZodObject<{
            objectCodename: z.ZodString;
            key: z.ZodString;
            data: z.ZodPipe<z.ZodUnknown, z.ZodTransform<DomainSeedRowData, unknown>>;
        }, z.core.$strict>>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type CreateDomainObjectsStep = z.infer<typeof createDomainObjectsStepSchema>;
export type SeedDomainRowsStep = z.infer<typeof seedDomainRowsStepSchema>;
export interface DomainGeneratorStepOrderEntry {
    readonly type: string;
    readonly dependsOn?: readonly string[];
}
/** Checks the canonical placement of domain authoring steps inside a generator plan. */
export declare const validateDomainGeneratorStepOrder: (steps: readonly DomainGeneratorStepOrderEntry[]) => void;
export type DomainSeedRowUuidResolver = (objectCodename: string, key: string) => string | undefined;
export type ResolvedDomainSeedRowDataValue = string | number | boolean | null | ResolvedDomainSeedRowDataValue[] | {
    [key: string]: ResolvedDomainSeedRowDataValue;
};
export type ResolvedDomainSeedRowData = {
    [key: string]: ResolvedDomainSeedRowDataValue;
};
/** Replaces typed references using UUIDs for rows that the caller has already seeded. */
export declare const resolveDomainSeedRowData: (input: unknown, resolveEarlierRowUuid: DomainSeedRowUuidResolver) => ResolvedDomainSeedRowData;

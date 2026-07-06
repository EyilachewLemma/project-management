import {z} from "zod";

export const projectSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters").max(100, "Name must be at most 100 characters"),
    description: z.string().min(10, "Description must be at least 10 characters").max(100, "Description must be at most 100 characters" ),
    workspaceId:z.string().min(1,"Workspace id is required"),
    start_date: z.string(),
    end_date:   z.string(),
    manager_id: z.string().min(1,"Manager id is required"),
})


export type ProjectDto = z.infer<typeof projectSchema>;
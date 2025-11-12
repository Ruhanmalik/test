import { setResponseStatus, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get request body
        const body = await readBody(event)
        const { note, constituentId, createdName } = body
        
        // Validate required fields
        if (!note) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'Note content is required' 
            }
        }
        
        // Validate constituent exists if constituentId is provided
        if (constituentId) {
            const constituent = await prisma.constituent.findUnique({
                where: { id: constituentId }
            })
            
            if (!constituent) {
                setResponseStatus(event, 404)
                return { 
                    success: false,
                    error: `No constituent found with id: ${constituentId}` 
                }
            }
        }
        
        // Create the note
        const createdNote = await prisma.note.create({
            data: {
                note,
                constituentId: constituentId || null,
                createdName: createdName || null
            },
            include: {
                constituent: true
            }
        })
        
        setResponseStatus(event, 201)
        return {
            success: true,
            note: createdNote,
            message: 'Note created successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error creating note: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})


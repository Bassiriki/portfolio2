import Joi from 'joi';

export const createJOISchema = Joi.object({
    titre: Joi.string().required().messages({
        'string.empty': 'Le titre est obligatoire',
        'any.required': 'Le titre est obligatoire'
    }),
    description: Joi.string().allow('', null).optional(),
    image: Joi.string().allow('', null).optional(), // Added image field
    startDate: Joi.date().required().messages({
        'date.base': 'La date de début doit être une date valide',
        'any.required': 'La date de début est obligatoire'
    }),
    endDate: Joi.date().min(Joi.ref('startDate')).required().messages({
        'date.base': 'La date de fin doit être une date valide',
        'date.min': 'La date de fin doit être égale ou postérieure à la date de début',
        'any.required': 'La date de fin est obligatoire'
    }),
    isPublic: Joi.boolean().default(false),
    quiz: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().allow('', null).optional(),
        duration: Joi.number().min(0).optional(),
        questions: Joi.array().items(
            Joi.object({
                text: Joi.string().required(),
                type: Joi.string().valid('QCM', 'DISSERTATION').default('QCM'),
                duration: Joi.number().min(1).default(60),
                choices: Joi.when('type', {
                    is: 'QCM',
                    then: Joi.array().items(
                        Joi.object({
                            text: Joi.string().required(),
                            isCorrect: Joi.boolean().default(false)
                        })
                    ).min(1).required(),
                    otherwise: Joi.array().items(
                        Joi.object({
                            text: Joi.string().allow('', null),
                            isCorrect: Joi.boolean().default(false)
                        })
                    ).optional().allow(null)
                })
            })
        ).min(1).required()
    }).required()
});

export const updateJOISchema = Joi.object({
    titre: Joi.string().optional(),
    description: Joi.string().allow('', null).optional(),
    image: Joi.string().allow('', null).optional(), // Added image field
    startDate: Joi.date().optional(),
    endDate: Joi.date().when('startDate', {
        is: Joi.exist(),
        then: Joi.date().min(Joi.ref('startDate')).required(),
        otherwise: Joi.date().optional()
    }).messages({
        'date.min': 'La date de fin doit être égale ou postérieure à la date de début'
    }),
    isPublic: Joi.boolean().default(false),
    quiz: Joi.object({
        title: Joi.string().optional(),
        description: Joi.string().allow('', null).optional(),
        duration: Joi.number().min(0).optional(),
        questions: Joi.array().items(
            Joi.object({
                text: Joi.string().required(),
                type: Joi.string().valid('QCM', 'DISSERTATION').default('QCM'),
                duration: Joi.number().min(1).default(60),
                choices: Joi.when('type', {
                    is: 'QCM',
                    then: Joi.array().items(
                        Joi.object({
                            text: Joi.string().required(),
                            isCorrect: Joi.boolean().default(false)
                        })
                    ).min(1).required(),
                    otherwise: Joi.array().items(
                        Joi.object({
                            text: Joi.string().allow('', null),
                            isCorrect: Joi.boolean().default(false)
                        })
                    ).optional().allow(null)
                })
            })
        ).min(1).optional()
    }).optional()
});

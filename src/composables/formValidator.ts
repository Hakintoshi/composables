import { computed, ref, watch, type Ref } from 'vue';

type ValidateState<T> = {
    [K in keyof T]: {
        valid: boolean;
        errors?: string[];
    };
}

export type RulesForm<T> = {
    [K in keyof T]?: (value: T[K]) => { valid: boolean, error?: string }[];
}

export const useFormValidator = <T>(formData: Ref<T>, rules: RulesForm<T>) => {
    const validateState = ref<ValidateState<T>>({} as ValidateState<T>);

    const validate = () => {
        for (const field in formData.value) {
            
            if (!rules[field]) {
                validateState.value[field] = { valid: true, errors: []};
            } else {
                const resultValidate = rules[field](formData.value[field]);

                const errors = resultValidate.reduce<string[]>((acc, rule) => {
                    if (!rule.valid && rule.error) {
                        acc.push(rule.error);
                    }

                    return acc;
                }, []);

                const isValid = resultValidate.every((rule) => rule.valid);

                validateState.value[field] = { valid: isValid, errors};
            }
        }
    }
    
    const formIsValid = computed(() => {
        return Object.values(validateState.value).every((field) => (field as { valid: boolean }).valid)
    });

    watch(formData, () => {
        validate();
    }, { deep: true })
    
    return { valid: formIsValid, validatedFields: validateState, validate };
}
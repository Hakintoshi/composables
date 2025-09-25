import { ref } from "vue";

interface RequestOptions<TBody = unknown> {
    url: string;
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    headers?: Record<string, string>;
    body?: TBody;
}

export const useCustomFetch = <TData = unknown, TBody = unknown>(options: RequestOptions<TBody>) => {

    const data = ref<TData | null>(null);
    const error = ref<string | null>(null);
    const loading = ref(false);
    const status = ref<number | null>(null);

    const fetchData = async () => {
        loading.value = true;

        try {

            const response = await fetch(options.url, {
                method: options.method ?? 'GET',
                headers: options.headers ?? { 'Content-Type': 'application/json;charset=UTF-8' },
                body: JSON.stringify(options.body),
            });

            status.value = response.status;

            if (!response.ok) {
                const errorText = await response.text();
                error.value = `Ошибка: ${response.status} ${response.statusText} - ${errorText}`;
                data.value = null;
                return;
            }

            data.value = await response.json();

        } catch (err) {
            if (err instanceof Error) {
                error.value = err.message;
            }
            data.value = null;
        } finally {
            loading.value = false;
        };
    };

    return { data, status, loading, error, fetchData };
}
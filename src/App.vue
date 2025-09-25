<script setup lang="ts">
import { ref, onMounted } from 'vue';

import typedKeys from './utils/typedKeys.ts';
import { useCustomFetch } from './composables/customFetch.ts';
import { useFormValidator } from './composables/formValidator.ts';
import { type RulesForm } from './composables/formValidator.ts';

type FormData = {
    age: string;
    name: string;
    phone: string;
    color: string;
}

type Post = {
  userId: number;
  id: number;
  title: string;
  body: string;
}

const formData = ref<FormData>({
    age: '',
    name: '',
    phone: '',
    color: '',
})

const rules: RulesForm<FormData> = {
    age: (value) => [{ valid: Number(value) >= 18, error: 'Возраст должен быть не меньше 18' }],
    name: (value) => [ 
      { valid: value.length > 4, error: 'Имя должно быть больше 4 символов',}, 
      { valid: value ? value[0]?.toUpperCase() === value[0] : false, error: 'Имя должно начинаться с заглавной буквы' }
    ],
    color: (value) => [{ valid: value === 'red', error: 'Напишите красный по-английски' }]
}

const { valid, validatedFields, validate } = useFormValidator(formData, rules);
validate();

const { data, status, error, loading, fetchData } = useCustomFetch<Post[]>(
  { url: 'https://jsonplaceholder.typicode.com/posts' }
);

console.log(data.value, status.value, error.value, loading.value, 1)

onMounted(async () => {
  await fetchData();
})
</script>

<template>
  <div> 
    <h1>Valid - {{ valid }}</h1>
    <form>
      <div v-for="field of typedKeys(formData)" :key="field">
        <p>{{ validatedFields[field].errors?.join(',') }}</p>
        <input type="text" v-model="formData[field]">
      </div>
    </form>

    <div>
      <h1 v-if="loading">Загрузка...</h1>
      <div v-else v-for="post in data" :key="post.id">
        <h3>{{ post.title }}</h3>
        <p>{{ post.body }}</p>
      </div>
    </div>
  </div>
</template>

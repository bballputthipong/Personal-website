import { createArticle } from './src/app/actions/article';
import fs from 'fs';

async function run() {
    try {
        const formData = new FormData();
        formData.append('title', 'Test');
        formData.append('category', 'Category');
        formData.append('executiveSummary', 'Summary');
        formData.append('content', '<p>Test</p>');
        console.log("Calling createArticle...");
        await createArticle(formData);
        console.log('Success creating article with no attachments');

        const formData2 = new FormData();
        formData2.append('title', 'Test 2');
        formData2.append('category', 'Category');
        formData2.append('executiveSummary', 'Summary');
        formData2.append('content', '<p>Test 2</p>');

        const imgBuffer = fs.readFileSync('/tmp/test.jpg');
        // using native File
        const file = new File([new Uint8Array(imgBuffer)], 'test.jpg', { type: "image/jpeg" });
        formData2.append('imageFile', file);

        console.log("Calling createArticle with image...");
        await createArticle(formData2);
        console.log('Success creating article with image');

    } catch (e) {
        console.error('Error:', e);
    }
}
run();

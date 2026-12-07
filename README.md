# Ocean Survival · 3DARCHTECH

Game sinh tồn 3D nhiều người chơi, góc nhìn thứ ba trên trình duyệt (Three.js + Firebase). Không cần build: `index.html` (game), `admin.html` (trang quản trị), `net.js` (kết nối máy chủ).

## Vào game
1. **Biệt danh + mã PIN 6 số**: người mới đăng kí biệt danh (biệt danh đã có người dùng thì không đăng kí được), người cũ đăng nhập lại bằng biệt danh + PIN. Chọn một trong 7 nhân vật.
2. **Chọn vị trí spawn** trên bản đồ: chạm vào vùng biển để thả bè (không được trên đảo hay sát bè người khác). Người chơi cũ thấy bè cũ của mình và có thể giữ nguyên hoặc kéo bè tới chỗ mới.
3. **Chơi**: mọi người cùng một vùng biển, thấy nhau (có tên trên đầu), thấy bè, thuyền, cá mập của nhau. Cây bị chặt, dừa bị hái, heo rừng bị săn, ngày đêm và thời tiết giống nhau với mọi người. Có thể sang bè của bạn bè, đâm cá mập của họ (thịt về tay người hạ).
4. Nút **Đồ đạc** (phím I): bỏ bớt đồ vào thùng nổi (ai cũng nhặt được trong 30 phút) hoặc tặng cho người chơi đứng gần (10 m).
5. Tiến độ (túi đồ, chỉ số, bè, nhà, thống kê) tự lưu theo biệt danh mỗi 8 giây và khi thoát. Nút **Thoát** lưu rồi đăng xuất.

## Trang quản trị (`admin.html`)
Đăng nhập bằng email quản trị viên (khai báo trong Database Rules). Xem danh sách người chơi, trạng thái online, sức khoẻ, tài nguyên, bè; **thêm** người chơi (biệt danh + PIN), **sửa** (tên, nhân vật, chỉ số, túi đồ, khoá tài khoản), **cấp tài nguyên**, **xoá** người chơi.

## Cài đặt Firebase (một lần)
1. Authentication → Sign-in method → bật **Email/Password**; tạo sẵn tài khoản quản trị viên ở tab Users.
2. Realtime Database → Rules → dán `database.rules.json`, thay `ADMIN_EMAIL` bằng email quản trị viên, Publish.
3. Authentication → Settings → Authorized domains: thêm `brendontran667-cmyk.github.io`.
Không tải được Firebase thì game tự chuyển sang chế độ ngoại tuyến (lưu trên máy, chơi chung giữa các tab); thêm `?local=1` để thử.

## Cách chơi
1. Bạn đứng trên bè của mình giữa biển.
2. Bạn đứng trên một chiếc bè giữa biển. **Nhấp** vào vị trí bất kỳ trên bè hoặc mặt nước, nhân vật sẽ tự đi hoặc bơi tới đó.
3. Rời khỏi bè thì nhân vật chuyển sang bơi; leo lại lên bè thì đi bộ.
4. Mỗi nhân vật có 100 máu. Dưới nước có 3 đến 5 con cá mập; ở dưới nước quá 5 giây chúng đánh hơi thấy và lao tới, mỗi nhát cắn mất 10 máu. Lên bè để an toàn và hồi máu dần.
5. Hết máu thì chờ 10 giây để hồi sinh trên bè.
6. Túi đồ có 10 miếng bè rời: bấm vào ô miếng bè, rồi nhấp vào ô màu cam cạnh bè để nối thêm theo bất kỳ hướng nào.
7. Một ngày trong game dài 12 phút; ban đêm chỉ có trăng chiếu sáng. Biển có đàn cá nhỏ, cá heo và cá voi.

8. Bạn có dao, rìu, thuyền nhỏ, chai nước. Nút **Tấn công** hiện ngay trên cá mập hoặc heo rừng ở gần (phím Space); cá mập 100 máu, heo rừng 30 máu, mỗi nhát dao mất 5 máu.
9. Bấm vào thuyền để lên thuyền, nhấp vào đảo để chèo tới. Nút **Chặt cây** hiện ngay trên cây khi đứng cạnh (phím F): mỗi cây cho 50 gỗ. Cây dừa có nút **Hái dừa**, suối nước ngọt có nút **Lấy nước suối**.
10. Nút **Chế tạo** (phím C): tấm bè = 10 gỗ, đuốc = 1 gỗ (sáng 3 phút), nướng thịt = 3 thịt sống + 1 đuốc → 3 thịt chín, cùng tường, cửa ra vào, cửa sổ, mái nhà, cầu thang.
13. Chỉ số: máu, no, nước, năng lượng (100) và thân nhiệt. Ăn 1 thịt chín +30 no. Chai nước đựng 10 lần uống, mỗi lần +20; lấy nước từ mưa, trái dừa hoặc suối.
14. Thân nhiệt: nắng gắt giữa trưa làm nóng người, ngâm nước, mưa, bão và đêm làm lạnh. Quá 38,5°C hoặc dưới 35,5°C sẽ có cảnh báo và mất máu dần. Hãy vào nhà có mái che, uống nước hoặc thắp đuốc để sưởi.
15. Ngủ (phím Z, trên bè hoặc trên đảo): cần ngủ khoảng 1/3 thời gian mỗi ngày. Khi ngủ thời gian trôi nhanh gấp 8. Năng lượng về 0 thì mất máu dần.
16. Đuốc bấm một lần để thắp, bấm lần nữa để tắt; nhiên liệu còn lại được giữ.
17. Nút **Xây dựng** (phím B): mỗi loại tường, cửa ra vào, cửa sổ, mái nhà, cầu thang có sẵn 30. Tường và cửa sổ chắn đường, đi qua bằng cửa; cầu thang đưa bạn lên mái.
11. Thời tiết đổi ngẫu nhiên: nắng, trời mây, mưa, bão. Khi bão, bè chao đảo mạnh và sóng lớn có thể hất bạn xuống biển.
12. Bản đồ nhỏ ở góc dưới bên phải hiện vị trí của bạn, bè, thuyền, các đảo và cá mập.

Kéo chuột để xoay camera, lăn chuột để phóng to/thu nhỏ.

Giao diện theo chủ đề đại dương: kính biển sâu, dải màu aqua #9AF3F6 → #1478C4, chữ trắng bọt sóng #EAF8FF, vẫn giữ logo 3DARCHTECH (trong `assets/`).

Đồ họa: nước biển phản chiếu bầu trời, ánh nắng lấp lánh, gợn sóng nhỏ, bọt trên đỉnh sóng, vùng nước nông xanh ngọc và sóng vỗ bờ quanh đảo; bóng đổ mềm theo mặt trời và mặt trăng; bè gỗ có vân, sàn ván và lan can cọc gỗ + dây thừng; bầu trời xanh tươi với mây sợi mỏng trôi chậm; dừa lá bản to chuyển xanh vàng; đảo có cỏ, mỏm đá lớn và bụi tre; nước trong thấy rạn san hô, rong và đàn cá nhiệt đới quanh đảo; cá mập, cá heo, cá nhỏ có thân mượt; nhân vật Smart Cam bo tròn, khớp mượt.

## Cập nhật vòng 11: lặn biển, đáy biển phát sáng, sóng mạnh hơn

- **Lặn** (phím Q; khi lặn nhấp chuột vào hướng muốn bơi hoặc dùng W A S D / phím mũi tên hoặc nút **Lặn / Nổi lên** khi đang bơi): xuống sâu tối đa khoảng 6,5 m, có thanh **dưỡng khí** (hết trong khoảng 50 giây, hết khí sẽ mất máu). Camera theo người xuống dưới mặt nước, có sương xanh, tia nắng xuyên nước, bọt khí và phù du.
- **Cá mập chỉ sống ở vùng nước sâu**, không vào vùng nước nông gần đảo. Khi bạn lặn ra vùng nước sâu, sau 10 giây cá mập sẽ tới tấn công (đồng hồ hiện trên màn hình).
- **Đáy biển**: nhiều loại san hô (cành, bàn, hải quỳ), rặng san hô phát sáng nhẹ nhịp nhàng (rõ nhất về đêm), ánh sáng gợn (caustics), cua bò ven bờ, ốc, sao biển, nhím biển, bạch tuộc quanh mỗi đảo, sứa phát sáng và đàn cá dưới nước.
- **Vật lý**: sóng lớn hơn khi mưa/bão, bè và thuyền nhấp nhô mạnh hơn, người đang bơi bị sóng đẩy trôi và có thể bị sóng lớn đánh choáng. Người không còn xuyên qua cây, thuyền, người chơi khác và thùng đồ.
- **Cá heo và cá voi lưng gù** mới, dáng giống thật hơn; cá heo chỉ ở vùng nước đủ sâu, cá voi ở ngoài khơi.
- **Đập bỏ** trong chế độ Xây dựng: chọn công cụ Đập bỏ rồi nhấp vào phần xây sai (tường, cửa, mái, cầu thang được hoàn lại vào túi; tấm bè rời được hoàn lại nếu không phải 4 ô gốc, không có gì đứng trên và không làm bè bị tách rời).
- Nhân vật có thân, cổ, mũi và bàn tay tỉ lệ tự nhiên hơn.

## Cập nhật vòng 12: rạn san hô, âm thanh, hoạt ảnh

- Rạn san hô dày theo từng mảng với lối cát ở giữa: san hô bọt, ống bọt biển, san hô bàn màu kem, san hô đĩa xanh ngọc nhiều tầng, quạt biển, san hô ngón tay, san hô sừng hươu, rong dài đung đưa, hải quỳ. Nước ban ngày xanh ngọc sáng, nhiều tia nắng hơn, vân sáng trên cát rõ hơn.
- Cá mập không còn kẹt ở vùng nước nông: bơi men theo mép nước sâu, nếu lạc vào chỗ nông thì tự bơi ra.
- Bão hiếm hơn (khoảng 5% thời gian).
- Hoạt ảnh nhân vật: đứng yên sẽ nhìn quanh, vươn vai, gãi đầu, chống hông, ngước nhìn trời; ăn, uống, vẫy tay (phím G), ăn mừng khi chế tạo hoặc hạ cá mập, giật mình khi bị thương, sải tay khi lặn. Người chơi khác cũng thấy vẫy tay, ăn, uống.
- Âm thanh tổng hợp bằng Web Audio (không cần tải file): sóng biển, sóng vỗ bờ, gió, mưa, sấm, tiếng dưới nước, bước chân trên bè/cát, chặt cây, đâm, ăn, uống, té nước, bọt khí, hải âu, cảnh báo cá mập. Nút 🔊 cạnh nút phóng to hoặc phím M để bật/tắt.
- Đồ hoạ semi-real trên máy tính: mọi vật liệu chuyển sang vật liệu vật lý (PBR) có phản chiếu bầu trời mềm, da cá mập, cá heo, cá voi bóng ướt, mặt đất nhám tự nhiên; phản chiếu tự dịu đi về đêm và khi bão. Điện thoại giữ chế độ nhẹ để chạy mượt (thêm `?lq=1` để ép chế độ nhẹ trên máy tính).

## Cập nhật vòng 13

- Bè càng lớn càng ít chòng chành. Nhảy khỏi thuyền đang chèo (nút **Nhảy xuống** hoặc phím J). Chạy/bơi nhanh (giữ Shift hoặc bật nút **Chạy nhanh**), tốn thêm năng lượng.
- Hồi sinh thì thuyền về cạnh bè. Cập bờ đứng hẳn trên cát, nước nông thì lội bộ thay vì bơi úp mặt. Cá không còn nhô lên khỏi mặt nước.
- Cá mập chỉ tấn công khi bạn lặn sâu hơn 3 m trong vùng nước sâu suốt 15 giây.
- Xây dựng: ô xây chỉ hiện quanh chỗ bạn đứng. Leo cầu thang lên mái để xây tầng trên, tối đa 3 tầng. Đuốc treo tường (chọn trong Xây dựng) sáng về đêm và sưởi ấm.
- Rương đồ trên bè: cất đồ để không mất khi chết. Chết thì túi đồ (gỗ, thịt, cá, đuốc, lao, cung, mũi tên) rơi tại chỗ, ai cũng nhặt được. Người khác lên bè bạn có thể lục rương, bạn sẽ được báo.
- Vũ khí: cây lao (2 gỗ, 30 sát thương, phóng là mất 1 cây), cung (4 gỗ), mũi tên (1 gỗ, 15 sát thương). Bấm ô lao/cung để cầm, rồi giữ chuột hoặc giữ ngón tay trên mục tiêu để lấy lực (thanh Lực phóng), thả ra để phóng/bắn; có hoạt ảnh vung lao, giương cung kéo dây. Cá mập chỉ ở vùng nước sâu thẫm, không vào vùng nước xanh ngọc quanh đảo. Săn được cá (3 loài cá rạn san hô), lặn cầm dao cũng bắt được cá; 3 cá + 1 đuốc nướng thành 3 thịt chín.
- Đánh người chơi khác: dao −10, lao −30, mũi tên −15. Nhiều người cùng đánh một con cá mập, ai đứng gần nhất khi nó chết được thịt.
- Sang bè người khác chạy nhảy, ngủ được. Chủ bè đứng gần khách sẽ thấy nút **Đánh thức** hoặc **Đuổi xuống biển**. Chủ bè thoát game thì bè biến mất, khách rơi xuống biển.
- Nhạc nền: quản trị viên tải file nhạc (tối đa 8 MB) trong trang `admin.html`, nhạc được lưu thẳng trong Realtime Database (`music`, `musicData`). Người chơi bấm nút 🎵 để chọn bài, chỉnh âm lượng hoặc tắt. **Cần dán lại `database.rules.json` mới vào Firebase** (thay ADMIN_EMAIL bằng email quản trị) để mở quyền đọc nhạc cho người chơi và quyền tải lên cho admin.

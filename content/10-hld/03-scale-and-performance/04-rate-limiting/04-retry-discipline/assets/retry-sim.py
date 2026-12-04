#!/usr/bin/env python3
"""Mô phỏng minh hoạ cho bài retry-discipline (số liệu GIẢ ĐỊNH, không phải số đo thật).

Mô hình:
- N client cùng thất bại tại t = 0 (server sập, mọi kết nối đứt cùng lúc).
- Server ngừng hoạt động đến t = OUTAGE giây, sau đó xử lý tối đa CAPACITY request mỗi giây
  (request thứ CAPACITY+1 trở đi trong cùng giây bị từ chối). Không mô hình hoá việc server
  sập thêm vì quá tải => đây là kịch bản "dễ" cho mọi chiến lược.
- Client thử lại đến khi thành công. Chiến lược quyết định thời gian chờ giữa các lần.

Chạy: python3 retry-sim.py
"""
import random
from collections import defaultdict

N = 10_000          # số client
CAPACITY = 1_000    # request/giây server xử lý được sau khi hồi phục
OUTAGE = 20         # giây server ngừng
BASE = 1.0          # giây
CAP = 60.0          # giây
SEED = 42


def fixed(attempt, rng):
    return 1.0


def expo(attempt, rng):
    return min(CAP, BASE * 2 ** attempt)


def full_jitter(attempt, rng):
    return rng.uniform(0, min(CAP, BASE * 2 ** attempt))


def fixed_jitter(attempt, rng):
    # khoảng cố định 1 s nhưng lệch ngẫu nhiên ±50% (cửa sổ hẹp)
    return rng.uniform(0.5 * BASE, 1.5 * BASE)


def run(strategy, seed=SEED):
    rng = random.Random(seed)
    # giây -> danh sách client có lần thử rơi vào giây đó
    # lần thử đầu của mọi client là t=0 và đều thất bại (server đang sập)
    pending = defaultdict(list)
    for c in range(N):
        d = strategy(0, rng)
        pending[int(d)].append((c, 1, d))  # (client, số lần đã thử, thời điểm chính xác)
    done = 0
    attempts_after = 0
    peak = 0
    peak_t = None
    last_success_t = 0
    t = 0
    attempts_total = N  # lần thử đầu lúc t=0
    while done < N and t < 100_000:
        batch = pending.pop(t, [])
        if not batch:
            t += 1
            continue
        attempts_total += len(batch)
        if t >= OUTAGE:
            attempts_after += len(batch)
            if len(batch) > peak:
                peak, peak_t = len(batch), t
            rng.shuffle(batch)
            ok, fail = batch[:CAPACITY], batch[CAPACITY:]
            done += len(ok)
            if ok:
                last_success_t = t
        else:
            fail = batch
        for c, k, exact in fail:
            d = strategy(k, rng)
            nxt = exact + d
            # lần thử sớm nhất rơi vào giây kế tiếp (độ phân giải mô phỏng = 1 giây)
            pending[max(int(nxt), t + 1)].append((c, k + 1, nxt))
        t += 1
    return dict(peak=peak, peak_t=peak_t, attempts_after=attempts_after,
                attempts_total=attempts_total, finish=last_success_t, done=done)


def show(name, r):
    print(f"{name:20s} dinh={r['peak']:>6}/s (t={r['peak_t']})  "
          f"thu-sau-hoi-phuc={r['attempts_after']:>7}  tong-thu={r['attempts_total']:>7}  "
          f"xong-luc={r['finish']}s  done={r['done']}")


if __name__ == "__main__":
    for name, s in [("co-dinh-1s", fixed), ("co-dinh+jitter-50%", fixed_jitter),
                    ("mu-khong-jitter", expo), ("mu-full-jitter", full_jitter)]:
        show(name, run(s))
    # dải đỉnh của full jitter qua nhiều hạt giống ngẫu nhiên (seed)
    peaks = sorted(run(full_jitter, seed=k)["peak"] for k in range(200))
    print(f"full-jitter, 200 seed: dinh min={peaks[0]} trung-vi={peaks[100]} max={peaks[-1]}")

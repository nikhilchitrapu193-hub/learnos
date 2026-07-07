



<!-- Start of picture text -->
12<br>Chapter<br><!-- End of picture text -->

# **LIMITS AND DERIVATIVES** 

v **_With the Calculus as a key, Mathematics can be successfully applied to the explanation of the course of Nature – WHITEHEAD_** v 

## **<mark>12.1</mark> Introduction** 



This chapter is an introduction to Calculus. Calculus is that branch of mathematics which mainly deals with the study of change in the value of a function as the points in the domain change. First, we give an intuitive idea of derivative (without actually defining it). Then we give a naive definition of limit and study some algebra of limits. Then we come back to a definition of derivative and study some algebra of derivatives. We also obtain derivatives of certain standard functions. 

## **<mark>12.2</mark> Intuitive Idea of Derivatives** 

**Sir Issac Newton (1642-1727)** 

Physical experiments have confirmed that the body dropped **(1642-1727)** from a tall cliff covers a distance of 4.9 _t_<sup>2</sup> metres in _t_ seconds, i.e., distance _s_ in metres covered by the body as a function of time _t_ in seconds is given by _s_ = 4.9 _t_<sup>2</sup> _._ 

The adjoining Table 13.1 gives the distance travelled in metres at various intervals of time in seconds of a body dropped from a tall cliff. 

The objective is to find the veloctiy of the body at time _t_ = 2 seconds from this data. One way to approach this problem is to find the average velocity for various intervals of time ending at _t_ = 2 seconds and hope that these throw some light on the velocity at _t_ = 2 seconds. 

Average velocity between _t_ = _t_ 1 and _t = t2_ equals distance travelled between _t = t1_ and _t = t2_ seconds divided by  ( _t_ 2 – _t_ 1) _._ Hence the average velocity in the first two seconds 

Reprint 2026-27 

218 MATHEMATICS 

#### **Table 12.1** 



Likewise we compute the average velocitiy between _t_ = _t_ 1 and _t_ = 2 for various _t_ 1. The following Table 13.2 gives the average velocity ( _v_ ), _t_ = _t_ 1 seconds and _t_ = 2 seconds. 

||||**T**|**able 12.2**||||
|---|---|---|---|---|---|---|---|
|_t_1|0|1|1.5|1.8|1.9|1.95|1.99|
|_v_|9.8|14.7|17.15|18.62|19.11|19.355|19.551|



From Table 12.2, we observe that the average velocity is gradually increasing. As we make the time intervals ending at _t_ = 2 smaller, we see that we get a better idea of the velocity at _t_ = 2. Hoping that nothing really dramatic happens between 1.99 seconds and 2 seconds, we conclude that the average velocity at _t_ = 2 seconds is just above 19.551 _m_ / _s_ . 

This conclusion is somewhat strengthened by the following set of computation. Compute the average velocities for various time intervals starting at _t_ = 2 seconds. As before the average velocity _v_ between _t_ = 2 seconds and _t_ = _t_ 2 seconds is 



Distance travelled in _t_ <u>2</u> seconds − Distance travelled in 2 seconds = 



Reprint 2026-27 

LIMITS AND DERIVATIVES            219 



The following Table 12.3 gives the average velocity _v_ in metres per second between _t_ = 2 seconds and _t_ seconds. 2 

**Table 12.3** 

|_t_2|4|3|2.5|2.2|2.1|2.05|2.01|
|---|---|---|---|---|---|---|---|
|_v_|29.4|24.5|22.05|20.58|20.09|19.845|19.649|



Here again we note that if we take smaller time intervals starting at _t_ = 2, we get better idea of the velocity at _t_ = 2. 

In the first set of computations, what we have done is to find average velocities in increasing time intervals ending at _t_ = 2 and then hope that nothing dramatic happens just before _t_ = 2. In the second set of computations, we have found the average velocities decreasing in time intervals ending at _t_ = 2 and then hope that nothing dramatic happens just after _t_ = 2. Purely on the physical grounds, both these sequences of average velocities must approach a common limit. We can safely conclude that the velocity of the body at _t_ = 2 is between 19.551 _m/s_ and 19.649 _m/s_ . Technically, we say that the instantaneous velocity at _t_ = 2 is between 19.551 _m/s_ and 19.649 _m/s_ . As is well-known, _velocity is the rate of change of displacement_ . Hence what we have accomplished is the following. From the given data of distance covered at various time instants we have estimated the rate of 

change of the distance at a given instant of time. We say that the _derivative_ of the distance function _s_ = 4.9 _t_<sup>2</sup> at _t_ = 2 is between 19.551 and 19.649. 

An alternate way of viewing this limiting process is shown in Fig 12.1. This is a plot of distance _s_ of the body from the top of the cliff versus the time _t_ elapsed. In the limit as the sequence of time intervals _h_ 1, _h_ 2, ..., approaches zero, the sequence of average velocities approaches the same limit as does the sequence of ratios 

**Fig 12.1** 

Reprint 2026-27 

220 MATHEMATICS 



where C1B1 = _s_ 1 – _s_ 0 is the distance travelled by the body in the time interval _h_ 1 = AC1, etc. From the Fig 12.1 it is safe to conclude that this latter sequence approaches the slope of the tangent to the curve at point A. In other words, the instantaneous velocity _v_ ( _t_ ) of a body at time _t_ = 2 is equal to the slope of the tangent of the curve _s_ = 4.9 _t_<sup>2</sup> at _t_ = 2. 

## **<mark>12.3</mark> Limits** 

The above discussion clearly points towards the fact that we need to understand limiting process in greater clarity. We study a few illustrative examples to gain some familiarity with the concept of limits. 

Consider the function _f_ ( _x_ ) = _x_<sup>2</sup> _._ Observe that as _x_ takes values very close to 0, the value of _f_ ( _x_ ) also moves towards 0 (See Fig 2.10 Chapter 2). We say 



(to be read as limit of _f_ ( _x_ ) as _x_ tends to zero equals zero).  The limit of _f_ ( _x_ ) as _x_ tends to zero is to be thought of as the value _f_ ( _x_ ) should assume at _x =_ 0. 

In general as _x_ → _a_ , _f_ ( _x_ ) → _l_ , then _l_ is called _limit of the function f_ ( _x_ ) which is symbolically written as lim _x_ → _a_<sup>_f_</sup> ( _x_ ) = _l_ . 

Consider the following function _g_ ( _x_ ) = | _x_ |, _x_ ≠ 0. Observe that _g_ (0) is not defined. Computing the value of _g_ ( _x_ ) for values of _x_ very near to 0, we see that the value of _g_ ( _x_ ) moves 

lim towards 0. So, _x_ →0<sup>_g_(</sup><sup>_x_)= 0. This is intuitively</sup> clear from the graph of _y_ = | _x_ | for _x_ ≠ 0. (See Fig 2.13, Chapter 2). 

Consider the following function. 



Compute the value of _h_ ( _x_ ) for values  of _x_ very near to 2 (but not at 2). Convince yourself that all these values are near to 4. This is somewhat strengthened by considering the graph of the function _y_ = _h_ ( _x_ ) given here (Fig 12.2). 

**Fig 12.2** 

Reprint 2026-27 

LIMITS AND DERIVATIVES            221 

In all these illustrations the value which the function should assume at a given point _x_ = _a_ did not really depend on how is _x_ tending to _a._ Note that there are essentially two ways _x_ could approach a number _a_ either from left or from right, i.e., all the values of _x_ near _a_ could be less than _a_ or could be greater than _a._ This naturally leads to two limits – the _right hand limit_ and the _left hand limit_ . _Right hand limit_ of a function _f_ ( _x_ ) is that value of _f_ ( _x_ ) which is dictated by the values of _f_ ( _x_ ) when _x_ tends to _a_ from the right. Similarly, the _left hand limit_ . To illustrate this, consider the function 



Graph of this function is shown in the Fig 12.3. It is clear that the value of _f_ at 0 dictated by values of _f_ ( _x_ ) with _x_ ≤ 0 equals 1, i.e., the left hand limit of _f_ ( _x_ ) at 0 is 



Similarly, the value of _f_ at 0 dictated by values of _f_ ( _x_ ) with _x_ > 0 equals 2, i.e., the right hand limit of _f_ ( _x_ ) at 0 is 



In this case the right and left hand limits are different, and hence we say that the limit of _f_ ( _x_ ) as _x_ tends to zero does not exist (even though the function is defined at 0). 

### **_Summary_** 

We say _x_<sup>lim</sup> → _a_ **–**<sup>_f_(</sup><sup>_x_) is the expected value of</sup><sup>_f_at</sup><sup>_x_=</sup><sup>_a_given the values of</sup><sup>_f_near</sup> _x_ to the left of _a_ . This value is called the _left hand limit_ of _f_ at _a_ . 

We say<sup>lim</sup> + (<sup>_x_</sup> ) is the expected value of _f_ at _x_ = _a_ given the values of _x_ → _a_<sup>_f_</sup> _f_ near _x_ to the right of _a_ . This value is called the _right hand limit_ of _f_ ( _x_ ) at _a_ . If the right and left hand limits coincide, we call that common value as the limit of _f_ ( _x_ ) at _x_ = _a_ and denote it by<sup>lim</sup> _x_ → _a_<sup>_f_(</sup><sup>_x_).</sup> 

**Illustration 1** Consider the function _f_ ( _x_ ) = _x_ + 10. We want to find the limit of this function at _x_ = 5. Let us compute the value of the function _f_ ( _x_ ) for _x_ very near to 5. Some   of the points near and to the left of 5 are 4.9, 4.95, 4.99, 4.995. . ., etc. Values of the function at these points are tabulated below. Similarly, the real number 5.001, 

Reprint 2026-27 

222 MATHEMATICS 

5.01, 5.1 are also points near and to the right of 5. Values of the function at these points are also given in the Table 12.4. 

**Table 12.4** 

|_x_|4.9|4.95|4.99|4.995|5.001|5.01|5.1|
|---|---|---|---|---|---|---|---|
|_f_(_x_)|14.9|14.95|14.99|14.995|15.001|15.01|15.1|



From the Table 12.4, we deduce that value of _f_ ( _x_ ) at _x =_ 5 should be greater than 14.995 and less than 15.001 assuming nothing dramatic happens between _x =_ 4.995 and 5.001. It is reasonable to assume that the value of the _f_ ( _x_ ) at _x_ = 5 as dictated by the numbers to the left of 5 is 15, i.e., 



Similarly, when _x_ approaches 5 from the right, _f_ ( _x_ ) should be taking value 15, i.e., 



Hence, it is likely that the left hand limit of _f_ ( _x_ ) and the right hand limit of _f_ ( _x_ ) are both equal to 15. Thus, 



This conclusion about the limit being equal to 15 is somewhat strengthened by seeing the graph of this function which is given in Fig 2.16, Chapter 2. In this figure, we note that as _x_ approaches 5 from either right or left, the graph of the function _f_ ( _x_ ) _= x_ +10 approaches the point (5, 15). 

We observe that the value of the function at _x =_ 5 also happens to be equal to 15. 

**Illustration 2** Consider the function _f_ ( _x_ ) _= x_<sup>3</sup> . Let us try to find the limit of this function at _x =_ 1. Proceeding as in the previous case, we tabulate the value of _f_ ( _x_ ) at _x_ near 1. This is given in the Table 12.5. 

||||**Table 12.5**||||
|---|---|---|---|---|---|---|
|_x_|0.9|0.99|0.999|1.001|1.01|1.1|
|_f_(_x_)|0.729|0.970299|0.997002999|1.003003001|1.030301|1.331|



From this table, we deduce that value of _f_ ( _x_ ) at _x_ = 1 should be greater than 0.997002999 and less than 1.003003001 assuming nothing dramatic happens between 

Reprint 2026-27 

LIMITS AND DERIVATIVES            223 

_x =_ 0.999 and 1.001. It is reasonable to assume that the value of the _f_ ( _x_ ) at _x =_ 1 as dictated by the numbers to the left of 1 is 1, i.e., 



Similarly, when _x_ approaches 1 from the right, _f_ ( _x_ ) should be taking value 1, i.e., 



Hence, it is likely that the left hand limit of _f_ ( _x_ ) and the right hand limit of _f_ ( _x_ ) are both equal to 1. Thus, 



This conclusion about the limit being equal to 1 is somewhat strengthened by seeing the graph of this function which is given in Fig 2.11, Chapter 2. In this figure, we note that as _x_ approaches 1 from either right or left, the graph of the function _f_ ( _x_ ) _= x_<sup>3</sup> approaches the point (1, 1). 

We observe, again, that the value of the function at _x_ = 1 also happens to be equal to 1. 

**Illustration 3** Consider the function _f_ ( _x_ ) _=_ 3 _x_ . Let us try to find the limit of this function at _x_ = 2. The following Table 12.6 is now self-explanatory. 

**Table 12.6** 

|_x_|1.9|1.95|1.99|1.999|2.001|2.01|2.1|
|---|---|---|---|---|---|---|---|
|_f_(_x_)|5.7|5.85|5.97|5.997|6.003|6.03|6.3|



As before we observe that as _x_ approaches 2 from either left or right, the value of _f_ ( _x_ ) seem to approach 6. We record this as 



Its graph shown in Fig 12.4 strengthens this fact. 

Here again we note that the value of the function at _x_ = 2 coincides with the limit at _x_ = 2. 

**Illustration 4** Consider the constant function _f_ ( _x_ ) = 3. Let us try to find its limit at _x =_ 2. This function being the constant function takes the same 

**Fig 12.4** 

Reprint 2026-27 

224 MATHEMATICS 

value (3, in this case) everywhere, i.e., its value at points close to 2 is 3. Hence 

_x_ li→m2 _f_ ( _x_ ) = _x_ lim→2+ _f_ ( _x_ ) = lim _x_ →2 _f_ ( _x_ ) = 3 

Graph of _f_ ( _x_ ) _=_ 3 is anyway the line parallel to _x_ -axis passing through (0, 3) and is shown in Fig 2.9, Chapter 2. From this also it is clear that the required limit is 3. In fact, it is easily observed that _x_ lim→ _a_<sup>_f_</sup> (<sup>_x_</sup> ) = 3 for any real number _a_ . 

**Illustration 5** Consider the function _f_ ( _x_ ) _= x_<sup>2</sup> _+ x_ . We want to find lim _x_ →1 _f_ ( _x_ ) . We tabulate the values of _f_ ( _x_ ) near _x =_ 1 in Table 12.7. 

||||**Table 12.7**||||
|---|---|---|---|---|---|---|
|_x_|0.9|0.99|0.999|1.01|1.1|1.2|
|_f_(_x_)|1.71|1.9701|1.997001|2.0301|2.31|2.64|



From this it is reasonable to deduce that 

_x_ lim→1− _f_ ( _x_ ) = _x_ lim→1+ _f_ ( _x_ ) = lim _x_ →1 _f_ ( _x_ ) = 2 . 

From the graph of _f_ ( _x_ ) _= x_<sup>2</sup> + _x_ shown in the Fig 12.5,  it is clear that as _x_ approaches 1, the graph approaches (1, 2). Here, again we observe that the 



Now, convince yourself of the following three facts: 





Reprint 2026-27 

LIMITS AND DERIVATIVES            225 

**Illustration 6** Consider the function _f_ ( _x_ ) = sin _x._ We are interested in lim sinπ _x_ , _x_ → 2 where the angle is measured in radians. 

π Here, we tabulate the (approximate) value of _f_ ( _x_ ) near (Table 12.8) _._ From 2 this, we may deduce that 



Further, this is supported by the graph of _f_ ( _x_ ) _=_ sin _x_ which is given in the Fig 3.8 (Chapter 3). In this case too, we observe that lim sin _x_ = 1. π _x_ → 2 

**Table 12.8** 

|_x_|0.1<br>2<br>π −|0.01<br>2<br>π −|0.01<br>2<br>π +|0.1<br>2<br>π +|
|---|---|---|---|---|
|_f_(_x_)|0.9950|0.9999|0.9999|0.9950|



**Illustration 7** Consider the function _f_ ( _x_ ) = _x_ + cos _x_ . We want to find the lim _x_ →0<sup>_f_(</sup><sup>_x_).</sup> Here we tabulate the (approximate) value of _f_ ( _x_ ) near 0 (Table 12.9). 

**Table 12.9** 

|_x_|– 0.1|– 0.01|– 0.001|0.001|0.01|0.1|
|---|---|---|---|---|---|---|
|_f_(_x_)|0.9850|0.98995|0.9989995|1.0009995|1.00995|1.0950|



From the Table 13.9, we may deduce that 



In this case too, we observe that lim _x_ →0<sup>_f_(</sup><sup>_x_) =</sup><sup>_f_(0) = 1.</sup> 

Now, can you convince yourself that 



Reprint 2026-27 

226 MATHEMATICS 

1 **Illustration 8** Consider the function _f_ ( _x_ ) = 2 for _x_ > 0 . We want to know lim _x x_ →0<sup>_f_(</sup><sup>_x_).</sup> 

Here, observe that the domain of the function is given to be all positive real numbers. Hence, when we tabulate the values of _f_ ( _x_ ) _,_ it does not make sense to talk of _x_ approaching 0 from the left. Below we tabulate the values of the function for positive _x_ close to 0 (in this table _n_ denotes any positive integer). 

From the Table 12.10 given below, we see that as _x_ tends to 0, _f_ ( _x_ ) becomes larger and larger. What we mean here is that the value of _f_ ( _x_ ) may be made larger than any given number. 

**Table 12.10** 

|_x_<br>1|0.1|0.01|10<sup>–</sup><sup>_n_</sup>|
|---|---|---|---|
|_f_(_x_)<br>1|100|10000|10<sup>2</sup><sup>_n_</sup>|



Mathematically, we say 



We also remark that we will not come across such limits in this course. 

**Illustration 9** We want to find lim _x_ →0 _f_ ( _x_ ) , where 



As usual we make a table of _x_ near 0 with _f_ ( _x_ ) _._ Observe that for negative values of _x_ we need to evaluate _x_ – 2 and for positive values, we need to evaluate _x_ + 2. 

**Table 12.11** 

|_x_|– 0.1|– 0.01|– 0.001|0.001|0.01|0.1|
|---|---|---|---|---|---|---|
|_f_(_x_)|– 2.1|– 2.01|– 2.001|2.001|2.01|2.1|



From the first three entries of the Table 12.11, we deduce that the value of the function is decreasing to –2 and hence. 

lim− _f_ ( _x_ ) = −2 _x_ →0 

Reprint 2026-27 

LIMITS AND DERIVATIVES            227 

From the last three entires of the table we deduce that the value of the function is increasing from 2 and hence 



Since the left and right hand limits at 0 do not coincide, 

we say that the limit of the function at 0 does not exist. Graph of this function is given in the Fig12.6. Here, we remark that the value of the function at _x_ = 0 is well defined and is, indeed, equal to 0, but the limit of the function at _x_ = 0 is not even defined. 

|**Illustration 1**<br>where|**0 **As a final|illustration, we find<br>( )<br>1<br>lim<br>_x_<br>_f x_<br>→<br>,<br>( )<br>2<br>1<br>0<br>1<br>_x_<br>_x_<br>_f x_<br>_x_<br>+<br>≠<br><br>= <br>=<br><br>**Table 12.12**|**Fig 12**|**.6**|
|---|---|---|---|---|
|_x_|0.9|0.99<br>0.999<br>1.001|1.01|1.1|
|_f_(_x_)|2.9|2.99<br>2.999<br>3.001|3.01|3.1|



As usual we tabulate the values of _f_ ( _x_ ) for _x_ near 1. From the values of _f_ ( _x_ ) for _x_ less than 1, it seems that the function should take value 3 at _x_ = 1., i.e., 



Similarly, the value of _f_ ( _x_ ) should be 3 as dictated by values of _f_ ( _x_ ) at _x_ greater than 1. i.e. 



But then the left and right hand limits coincide and hence 

_x_ lim→1− _f_ ( _x_ ) = _x_ lim→1+ _f_ ( _x_ ) = lim _x_ →1 _f_ ( _x_ ) = 3 . 

Graph of function given in Fig 12.7 strengthens our deduction about the limit. Here, we 

**Fig 12.7** 

Reprint 2026-27 

228 MATHEMATICS 

note that  in general, at a given point the value of the function and its limit may be different (even when both are defined). 

**12.3.1** **_Algebra of limits_** In the above illustrations, we have observed that the limiting process respects addition, subtraction, multiplication and division as long as the limits and functions under consideration are well defined. This is not a coincidence. In fact, below we formalise these as a theorem without proof. 

**Theorem 1** Let _f_ and _g_ be two functions such that both lim<sup>andlim</sup><sup>_g_(</sup><sup>_x_)exist.</sup> _x_ → _a_<sup>_f_(</sup><sup>_x_)</sup> _x_ → _a_ Then 

(i) Limit of sum of two functions is sum of the limits of the functions, i.e., 

> lim<sup>=lim</sup><sup>_f_(</sup><sup>_x_)+lim</sup><sup>_g_(</sup><sup>_x_)</sup><sup>_._</sup> _x_ → _a_<sup>[</sup><sup>_f_(</sup><sup>_x_) +</sup><sup>_g_(</sup><sup>_x_)]</sup> _x_ → _a x_ → _a_ 

- (ii) Limit of difference of two functions is difference of the limits of the functions, i.e., 

lim<sup>–</sup><sup>_g_(</sup><sup>_x_)] =lim</sup><sup>_f_(</sup><sup>_x_)–lim</sup> _x_ → _a_<sup>[</sup><sup>_f_(</sup><sup>_x_)</sup> _x_ → _a x_ → _a_<sup>g(</sup><sup>_x_)</sup><sup>_._</sup> 

- (iii) Limit of product of two functions is product of the limits of the functions, i.e., 

lim<sup>[</sup><sup>_f_(</sup><sup>_x_).</sup><sup>_g_(</sup><sup>_x_)]=lim</sup><sup>_f_(</sup><sup>_x_).limg(</sup><sup>_x_)</sup><sup>_._</sup> _x_ → _a x_ → _a x_ → _a_ 

(iv) Limit of quotient of two functions is quotient of the limits of the functions (whenever the denominator is non zero), i.e., 



<mark>A</mark><sup>**<mark>Note</mark>**In particular as a special case of (iii), when</sup><sup>_g_is the constant function</sup> such that _g_ ( _x_ ) = λ _,_ for some real number λ , we have 



In the next two subsections, we illustrate how to exploit this theorem to evaluate limits of special types of functions. 

**12.3.2** **_Limits of polynomials and rational functions_** A function _f_ is said to be a polynomial function of degree _n f_ ( _x_ ) = _a0_ + _a_ 1 _x_ + _a_ 2 _x_<sup>2</sup> +. . . + _anx_<sup>_n_</sup> , where _a_ i _s_ are real numbers such that _a_ ≠ 0 for some natural number _n. n_ 

We know that lim _x_ → _a_<sup>_x_=</sup><sup>_a_. Hence</sup> 

Reprint 2026-27 

LIMITS AND DERIVATIVES            229 



An easy exercise in induction on _n_ tells us that 



2 _n_ Now, let _f_ ( _x_ ) = _a_ 0 + _a x_ 1 + _a_ 2 _x_ + ... + _an x_ be a polynomial function. Thinking of each of _a_ 0 , _a_ 1 _x_ , _a_ 2 _x_ 2 ,..., _an xn_ as a function, we have 



(Make sure that you understand the justification for each step in the above!) 



are polynomials such that _h_ ( _x_ ) ≠ 0. Then 



However, if _h_ ( _a_ ) = 0, there are two scenarios – (i) when _g_ ( _a_ ) ≠ 0 and (ii) when _g_ ( _a_ ) = 0. In the former case we say that the limit does not exist. In the latter case we can write _g_ ( _x_ ) = ( _x_ – _a_ )<sup>_k_</sup> _g_ 1 ( _x_ ), where _k_ is the maximum of powers of ( _x_ – _a_ ) in _g_ ( _x_ ) Similarly, _h_ ( _x_ ) = ( _x_ – _a_ )<sup>_l_</sup> _h_ 1 ( _x_ ) as _h_ ( _a_ ) = 0. Now, if _k_ > _l,_ we have 



Reprint 2026-27 

230 MATHEMATICS 



If _k_ < _l,_ the limit is not defined. 



**Solution** The required limits are all limits of some polynomial functions. Hence the limits are the values of the function at the prescribed points. We have 



**Example 2** Find the limits: 

**Solution** All the functions under consideration are rational functions. Hence, we first 0 evaluate these functions at the prescribed points. If this is of the form 0<sup>, we try to</sup> rewrite the function cancelling the factors which are causing the limit to be of 0 the form 0<sup>.</sup> 

Reprint 2026-27 

LIMITS AND DERIVATIVES            231 



0 (ii) Evaluating the function at 2, it is of the form 0<sup>.</sup> 



0 (iii) Evaluating the function at 2, we get it of the form 0<sup>.</sup> 



which is not defined. 

0 (iv) Evaluating the function at 2, we get it of the form 0<sup>.</sup> 





Reprint 2026-27 

232 MATHEMATICS 

(v) First, we rewrite the function as a rational function. 



0 Evaluating the function at 1, we get it of the form 



We remark that we could cancel the term ( _x_ – 1) in the above evaluation because _x_ ≠ 1<sup>.</sup> 

Evaluation of an important limit which will be used in the sequel is given as a theorem below. 

**Theorem 2** For any positive integer _n,_ 



**_<mark>Remark</mark>_** The expression in the above theorem for the limit is true even if _n_ is any rational number and _a_ is positive. 

Reprint 2026-27 

LIMITS AND DERIVATIVES            233 

**Proof** Dividing ( _x_<sup>_n_</sup> – _a_<sup>_n_</sup> _)_ by ( _x_ – _a),_ we see that 







**Example 3** Evaluate: 



**Solution** (i) We have 

Reprint 2026-27 

234 MATHEMATICS 

### **<mark>12.4</mark> Limits of Trigonometric Functions** 

The following facts (stated as theorems) about functions in general come in handy in calculating limits of some trigonometric functions. 

**Theorem 3** Let _f_ and<sup>_g_</sup> be two real valued functions with the same domain such that _f_ ( _x_ ) ≤ g( _x_ ) for all _x_ in the domain of definition, For some _a,_ if both<sup>lim</sup> _x_ → _a_<sup>_f_(</sup><sup>_x_)and</sup> 

> lim<sup>exist, thenlim≤lim</sup> _x_ → _a_<sup>_g_(</sup><sup>_x_)</sup> _x_ → _a_<sup>_f_(</sup><sup>_x_)</sup> _x_ → _a_<sup>_g_(</sup><sup>_x_). This is illustrated in Fig 12.8.</sup> **Fig 12.8** 



<!-- Start of picture text -->
Theorem 4 (Sandwich Theorem) Let  f,  g and  h  be real functions such that<br>f  ( x ) ≤  g (  x ) ≤  h ( x ) for all  x  in the common domain of definition. For some real number<br>a , if  lim x → a  f ( x ) =  l  =  lim x → a  h ( x ), then  lim x → a  g ( x ) =  l.  This is illustrated in Fig 12.9.<br>Fig 12.9<br><!-- End of picture text -->

Given below is a beautiful geometric proof of the following important inequality relating trigonometric functions. 



Reprint 2026-27 

LIMITS AND DERIVATIVES            235 

**Proof** We know that sin (– _x_ ) =  – sin _x_ and cos( _– x_ ) = cos _x._ Hence, it is sufficient π to prove the inequality for 0 < _x_ < . 2 



In the Fig 12.10, O is the centre of the unit circle such that 

π the angle AOC is _x_ radians and 0 < _x_ <<sup>and</sup> 2<sup>. Line segments B A</sup> CD are perpendiculars to OA _._ Further, join AC. Then 

Area of ∆OAC < Area of sector OAC < Area of ∆ OAB. 

**Fig 12.10** 



CD AB sin _x_ = OA<sup>(since OC = OA) and hence CD= OAsin</sup><sup>_x._Also  tan</sup><sup>_x_=</sup> OA<sup>and</sup> hence AB = OA _._ tan _x_ . Thus OA sin _x_ < OA _. x_ < OA _._ tan _x_ . Since length OA is positive, we have sin _x_ < _x_ < tan _x_ . 

π Since 0 < _x_ < 2<sup>, sin</sup><sup>_x_is positive and thus by dividing throughout by sin</sup><sup>_x,_we have</sup> 



which complete the proof. 

**Theorem 5** The following are two important limits. 



sin _x_ **Proof** (i) The  inequality in (*) says that the function is sandwiched between the _x_ function cos _x_ and the constant function which takes value 1. 

Reprint 2026-27 

236 MATHEMATICS 

lim Further, since _x_ →0<sup>cos</sup><sup>_x_= 1, we see that the proof of (i) of the theorem is</sup> complete by sandwich theorem. 



Then 



_x_ may be justified by putting _y_ = . 2 



Reprint 2026-27 

LIMITS AND DERIVATIVES            237 



A general rule that needs to be kept in mind while evaluating limits is the following. 

> _f_ <u>(</u> _x_ <u>)</u> lim Say, given that the limit _x_ → _a g_ ( _x_ ) exists and we want to evaluate this. First we check 

the value of _f_ ( _a_ ) and _g_ ( _a_ ). If both are 0, then we see if we can get the factor which is causing the terms to vanish, i.e., see if we can write _f_ ( _x_ ) = _f_ 1 ( _x_ ) _f_ 2( _x_ ) so that _f_ 1 ( _a_ ) = 0 and _f_ 2 ( _a_ ) ≠ 0. Similarly, we write _g_ ( _x_ ) = _g_ 1 ( _x_ ) _g_ 2( _x_ ), where _g_ 1( _a_ ) = 0 and _g_ 2( _a_ ) ≠ 0. Cancel out the common factors from _f_ ( _x_ ) and _g_ ( _x_ ) (if possible) and write 

Then 



## **<mark>EXERCISE 12.1</mark>** 

Evaluate the following limits in Exercises 1 to 22. 



Reprint 2026-27 

238 MATHEMATICS 









and if lim _x_ →1<sup>_f_(</sup><sup>_x_) =</sup><sup>_f_(1) what are possible values of</sup><sup>_a_and</sup><sup>_b_?</sup> 

Reprint 2026-27 

LIMITS AND DERIVATIVES            239 



For what value (s) of _a_ does<sup>lim</sup> _x_ → _a_<sup>_f_(</sup><sup>_x_) exists?</sup> 





## **<mark>12.5</mark> Derivatives** 

We have seen in the Section 13.2, that by knowing the position of a body at various time intervals it is possible to find the rate at which the position of the body is changing. It is of very general interest to know a certain parameter at various instants of time and try to finding the rate at which it is changing. There are several real life situations where such a process needs to be carried out. For instance, people maintaining a reservoir need to know when will a reservoir overflow knowing the depth of the water at several instances of time, Rocket Scientists need to compute the precise velocity with which the satellite needs to be shot out from the rocket knowing the height of the rocket at various times. Financial institutions need to predict the changes in the value of a particular stock knowing its present value. In these, and many such cases it is desirable to know how a particular parameter is changing with respect to some other parameter. The heart of the matter is derivative of a function at a given point in its domain of definition. 

Reprint 2026-27 

MATHEMATICS 

240 

**<mark>Definition 1</mark>** _Suppose f is a real valued function and a is a point in its domain of definition. The derivative of  f  at a is defined by_ 



′ _provided this limit exists. Derivative of f_ ( _x_ ) _at a is denoted by f_ ( _a_ ) _._ 

Observe that _f_ ′ ( _a_ ) quantifies the change in _f_ ( _x_ ) at _a_ with respect to _x._ 

**Example 5** Find the derivative at _x_ = 2 of the function _f_ ( _x_ ) = 3 _x._ 

**Solution** We have 



The derivative of the function 3 _x_ at _x_ = 2 is 3. 

**Example 6** Find the derivative of the function _f_ ( _x_ ) = 2 _x_<sup>2</sup> + 3 _x_ – 5 at _x_ =  –1. Also prove that _f_ ′ (0) + 3 _f_ ′ ( –1) = 0. 

**Solution** We first find the derivatives of _f_ ( _x_ ) at _x_ = –1 and at _x_ = 0. We have 





Reprint 2026-27 

LIMITS AND DERIVATIVES            241 



**_<mark>Remark</mark>_** At this stage note that evaluating derivative at a point involves effective use of various rules, limits are subjected to. The following illustrates this. 

**Example 7** Find the derivative of sin _x_ at _x_ = 0. 

**Solution** Let _f_ ( _x_ ) = sin _x._ Then 



**Example 8** Find the derivative of _f_ ( _x_ ) = 3 at _x_ = 0 and at _x_ = 3. 

**Solution** Since the derivative measures the change in function, intuitively it is clear that the derivative of the constant function must be zero at every point. This is indeed, supported by the following computation. 



We now present a geometric interpretation of derivative of a function at a point. Let _y_ = _f_ ( _x_ ) be a function and let P = ( _a_ , _f_ ( _a_ )) and Q = ( _a_ + _h_ , _f_ ( _a_ + _h_ ) be two points close to each other on the graph of this function. The Fig 12.11 is now self explanatory. 

**Fig 12.11** 

Reprint 2026-27 

242 MATHEMATICS 



From the triangle PQR, it is clear that the ratio whose limit we are taking is precisely equal to tan(QPR) which is the slope of the chord PQ. In the limiting process, as _h_ tends to 0, the point Q tends to P and we have 



This is equivalent to the fact that the chord PQ tends to the tangent at P of the curve _y_ = _f_ ( _x_ ). Thus the limit turns out to be equal to the slope of the tangent. Hence 

′ _f_ ( _a_ ) = tan ψ . 

For a given function _f_ we can find the derivative at every point. If the derivative exists at every point, it defines a new function called the derivative of _f ._ Formally, we define derivative of a function as follows. 

**<mark>Definition 2</mark>** _Suppose f  is a real valued function, the function defined by_ 



_wherever the limit exists is defined to be the derivative of f at x and is denoted by f_ ′( _x_ ) _. This definition of derivative is also called the first principle of derivative._ 



or _y_ with respect to _x._ It is also denoted by D ( _f_ ( _x_ ) ). Further, derivative of _f_ at _x = a_ 



**Example 9** Find the derivative of _f(x)_ = 10 _x._ 



Reprint 2026-27 

LIMITS AND DERIVATIVES            243 



**Example 10** Find the derivative of _f_ ( _x_ ) = _x_<sup>2</sup> _._ 



**Example 11** Find the derivative of the constant function _f_ ( _x_ ) = _a_ for a fixed real number _a_ . 

**Solution** We have, _f_ ′( _x_ ) = lim _f_ <u>(</u> _x_ + _h_ <u>)</u> − _f_ <u>(</u> _x_ <u>)</u> _h_ →0 _h_ 



1 **Example 12** Find the derivative of _f_ ( _x_ ) = 



Reprint 2026-27 

244 MATHEMATICS 

**12.5.1** **_Algebra of derivative of functions_** Since the very definition of derivatives involve limits in a rather direct fashion, we expect the rules for derivatives to follow closely that of limits. We collect these in the following theorem. 

**Theorem 5** Let _f_ and _g_ be two functions such that their derivatives are defined in a common domain. Then 

(i) Derivative of sum of two functions is sum of the derivatives of the functions. 



(ii) Derivative of difference of two functions is difference of the derivatives of the functions. 



(iii) Derivative of product of two functions is given by the following _product rule._ 



(iv) Derivative of quotient of two functions is given by the following _quotient rule_ (whenever the denominator is non–zero). 



The proofs of these follow essentially from the analogous theorem for limits. We will not prove these here. As in the case of limits this theorem tells us how to compute derivatives of special types of functions. The last two statements in the theorem may be restated in the following fashion which aids in recalling them easily: 

Let _u_ = _f_ ( _x_ ) and _v_ = _g_ ( _x_ ). Then 



This is referred to a Leibnitz rule for differentiating product of functions or the product rule. Similarly, the quotient rule is 

Reprint 2026-27 

LIMITS AND DERIVATIVES            245 



Now, let us tackle derivatives of some standard functions. 

It is easy to see that the derivative of the function _f_ ( _x_ ) = _x_ is the constant 



We use this and the above theorem to compute the derivative of _f_ ( _x_ ) = 10 _x_ = _x_ + .... + _x_ (ten terms). By ( _i_ ) of the above theorem 



We note that this limit may be evaluated using product rule too. Write _f_ ( _x_ ) = 10 _x_ = _uv_ , where _u_ is the constant function taking value 10 everywhere and _v_ ( _x_ ) = _x_ . Here, _f_ ( _x_ ) = 10 _x_ = _uv_ we know that the derivative of _u_ equals 0. Also derivative of _v_ ( _x_ ) = _x_ equals 1. Thus by the product rule we have 

′ ′ ′ ′ ′ _f_ ( _x_ ) = (10 _x_ ) = ( _uv_ ) = _u v_ + _uv_ = 0. _x_ +10.1 = 10 

On similar lines the derivative of _f_ ( _x_ ) = _x_<sup>2</sup> may be evaluated. We have _f_ ( _x_ ) = _x_<sup>2</sup> = _x .x_ and hence 



More generally, we have the following theorem. 

**Theorem 6** Derivative of _f_ ( _x_ ) = _x_<sup>_n_</sup> is _nx_<sup>_n_– 1</sup> for any positive integer _n._ 

**Proof** By definition of the derivative function, we have 



Reprint 2026-27 

246 MATHEMATICS 

Binomial theorem tells that ( _x_ + _h_ )<sup>_n_</sup> = ( _n_ C0 ) _xn_ + ( _n_ C1) _xn_ −1 _h_ + ... + ( _n_ C _n_ ) _hn_ and hence ( _x_ + _h_ )<sup>_n_</sup> – _x_<sup>_n_</sup> = _h_ ( _nx_<sup>_n_– 1</sup> +... + _h_<sup>_n_– 1</sup> ) _._ Thus 



Alternatively, we may also prove this by induction on _n_ and the product rule as follows. The result is true for _n_ = 1, which has been proved earlier. We have 



**_<mark>Remark</mark>_** The above theorem is true for all powers of _x,_ i.e., _n_ can be any real number (but we will not prove it here). 

**12.5.2** **_Derivative of polynomials and trigonometric functions_** We start with the following theorem which tells us the derivative of a polynomial function. 

**Theorem 7** Let _f(x)_ = _an xn_ + _an_ −1 _xn_ −1 + .... + _a x_ 1 + _a_ 0 be a polynomial function, where _ai s_ are all real numbers and _an_ ≠ 0. Then, the derivative function is given by 



Proof of this theorem is just putting together part (i) of Theorem 5 and Theorem 6. 

**Example 13** Compute the derivative of 6 _x_<sup>100</sup> – _x_<sup>55</sup> + _x_ . 

**Solution** A direct application of the above theorem tells that the derivative of the above function is 600 _x_ 99 − 55 _x_ 54 +1<sup>.</sup> 

Reprint 2026-27 

LIMITS AND DERIVATIVES            247 

**Example 14** Find the derivative of _f_ ( _x_ ) = 1 + _x_ + _x_<sup>2</sup> + _x_<sup>3</sup> +... + _x_<sup>50</sup> at _x_ = 1. **Solution** A direct application of the above Theorem 6 tells that the derivative of the above function is 1 + 2 _x_ + 3 _x_<sup>2</sup> + . . . + 50 _x_<sup>49</sup> _._ At _x_ = 1 the value of this function equals 



**Example 15** Find the derivative of _f_ ( _x_ ) = 



**Solution** Clearly this function is defined everywhere except at _x_ = 0. We use the quotient rule with _u_ = _x_ + 1 and _v_ = _x_ . Hence _u_ ′ = 1 and _v_ ′ = 1. Therefore 



**Example 16** Compute the derivative of sin _x_ . 

**Solution** Let _f_ ( _x_ ) = sin _x_ . Then 



**Example 17** Compute the derivative of tan _x._ **Solution** Let _f_ ( _x_ ) = tan _x_ . Then 



Reprint 2026-27 

248 MATHEMATICS 



**Example 18** Compute the derivative of _f_ ( _x_ ) = sin<sup>2</sup> _x_ . 

**Solution** We use the Leibnitz product rule to evaluate this. 



## **<mark>EXERCISE 12.2</mark>** 

**1.** Find the derivative of _x_<sup>2</sup> – 2 at _x_ = 10. 

**2.** Find the derivative of _x_ at _x_ = 1. 

**3.** Find the derivative of 99 _x_ at _x_ = l00. 

**4.** Find the derivative of the following functions from first principle. 



**5.** For the function 



Reprint 2026-27 

LIMITS AND DERIVATIVES            249 



**7.** For some constants _a_ and _b_ , find the derivative of 





**9.** Find the derivative of 



- **10** . Find the derivative of cos _x_ from first principle. 

**11.** Find the derivative of the following functions: 



## **_Miscellaneous Examples_** 

**Example 19** Find the derivative of _f_ from the first principle, where _f_ is given by 



**Solution** (i) Note that function is not defined at _x_ = 2. But, we have 



Reprint 2026-27 

250 MATHEMATICS 



> Again, note that the function _f_ ′ is also not defined at _x_ = 2. (ii) The function is not defined at _x_ = 0. But, we have 



> Again, note that the function _f_ ′ is not defined at _x_ = 0. 

**Example 20** Find the derivative of _f(x)_ from the first principle, where _f(x)_ is 

(i) sin _x_ + cos _x_ (ii) _x_ sin _x_ 



Reprint 2026-27 

LIMITS AND DERIVATIVES            251 





**Solution** (i) Recall the trigonometric formula sin 2 _x_ = 2 sin _x_ cos _x_ . Thus 





Reprint 2026-27 

252 MATHEMATICS 





1 Alternatively, this may be computed by noting that cot _x_ = . Here, we use the fact tan _x_ 

that the derivative of _tan x_ is _sec_<sup>_2_</sup> _x_ which we saw in Example 17 and also that the derivative of the constant function is 0. 



**Example 22** Find the derivative of 





Reprint 2026-27 

LIMITS AND DERIVATIVES            253 



(ii) We use quotient rule on the function 

_x_ + cos _x_ wherever it is defined. tan _x_ 



**_Miscellaneous Exercise on Chapter 12_** 

**1.** Find the derivative of the following functions from first principle: 



Find the derivative of the following functions (it is to be understood that _a, b, c, d, p, q, r_ and _s_ are fixed non-zero constants and _m_ and _n_ are integers): 



<!-- Start of picture text -->
2. ( x + a ) 3. ( px  +  q )  rx + s  4. ( ax + b )( cx + d )2<br>1<br>ax + b 1+ 1<br>5. 6. x 7. 2<br>cx + d 1 ax + bx + c<br>1 −<br>x<br>8. 2 ax + b 9. px 2 + qx + r 10. a 4 − b 2 + cos x<br>px + qx + r ax + b x x<br>11. 4 x  − 2 12. ( ax + b ) n 13. ( ax + b ) n ( cx + d ) m<br>cos x<br>14. sin ( x + a ) 15. cosec  x  cot  x 16.<br>1+ sin x<br><!-- End of picture text -->

Reprint 2026-27 

254 MATHEMATICS 





## **_Summary_** 

- ® The expected value of the function as dictated by the points to the left of a point defines the left hand limit of the function at that point. Similarly the right hand limit. 

- ® Limit of a function at a point is the common value of the left and right hand limits, if they coincide. 

- ®<sup>For a function</sup><sup>_f_and a real number</sup><sup>_a_,lim</sup><sup>_f_(</sup><sup>_x_) and</sup><sup>_f_(</sup><sup>_a_) may not be same (In</sup> _x_ → _a_ 

- fact, one may be defined and not the other one). 

- ® For functions _f_ and _g_ the following holds: 



- ® Following are some of the standard limits 



Reprint 2026-27 

LIMITS AND DERIVATIVES            255 

sin _x_ lim =1 _x_ →0 _x_ 1− cos _x_ lim =0 _x_ →0 _x_ ® The derivative of a function _f_ at _a_ is defined by ′ _<u>f</u>_ <u>(</u> _a_ + _h_ <u>)</u> − _<u>f</u>_ <u>(</u> _a_ <u>)</u> _f_ ( _a_ ) =limlim _h_ →00 _h_ ® Derivative of a function _f_ at any point _x_ is defined by ′ _dff_ <u>(</u> _x_ <u>)</u> _<u>f</u>_ <u>(</u> _x_ + _h_ <u>)</u> − _<u>f</u>_ <u>(</u> _x_ <u>)</u> _f_ ( _x_ ) = = lim _dx h_ →00 _h_ ® For functions _u_ and _v_ the following holds: ′ ′ ′ ( _u_ ± _v_ ) = _u_ ± _v_ ′ ′ ′ ( _uv_ ) = _u v_ + _uv_  _u_ =′′ _u v_ ′ − _uv_ ′   2 provided all are defined.  _v_  _v_ ®<sup>Following are some of the standard derivatives.</sup> _d n n_ −11 ( _x_ ) = _nx dx d_ (sin _x_ )=cos=coscos _x dx d_ (cos _x_ ) =− sin _x dx_ **_Historical Note_** 



<!-- Start of picture text -->
f  at  a  is defined by<br>′ f ( a + h ) − f ( a )<br>f ( a ) =limlim<br>h →00 h<br>® Derivative of a function  f  at any point  x  is defined by<br>′ dff ( x ) f ( x + h ) − f ( x )<br>f ( x ) = = lim<br>dx h →00 h<br>® For functions  u  and  v  the following holds:<br>′ ′ ′<br>( u ± v ) = u ± v<br>′ ′ ′<br>( uv ) = u v + uv<br> u =′′ u v ′ − uv ′<br>  2  provided all are defined.<br> v  v<br>® Following are some of the standard derivatives.<br>d n n −11<br>( x ) = nx<br>dx<br>d<br>(sin x )=cos=coscos x<br>dx<br>d<br>(cos x ) =− sin x<br>dx<br>Historical Note<br>In the history of mathematics two names are prominent to share the credit for<br>inventing calculus, Issac Newton (1642 – 1727) and G.W. Leibnitz (1646 – 1717).<br>Both of them independently invented calculus around the seventeenth century.<br>After the advent of calculus many mathematicians contributed for further<br>development of calculus. The rigorous concept is mainly attributed to the great<br><!-- End of picture text -->

In the history of mathematics two names are prominent to share the credit for inventing calculus, Issac Newton (1642 – 1727) and G.W. Leibnitz (1646 – 1717). Both of them independently invented calculus around the seventeenth century. After the advent of calculus many mathematicians contributed for further development of calculus. The rigorous concept is mainly attributed to the great 

Reprint 2026-27 

256 MATHEMATICS 

mathematicians, A.L. Cauchy, J.L.Lagrange and Karl Weierstrass. Cauchy gave the foundation of calculus as we have now generally accepted in our textbooks. Cauchy used D’ Alembert’s limit concept to define the derivative of a function. Starting with definition of a limit, Cauchy gave examples such as the limit of 

sinαα for α = 0. He wrote ∆∆ _<u>yx</u>_ = _<u>f</u>_ <u>(</u> _x_ + _i_ <u>)</u> _i_ − _<u>f</u>_ <u>(</u> _x_ <u>) ,</u> and called the limit for 

_i_ → 0, the “function derive’e, _y_ ′ for _f_ ′ ( _x_ )”. 

Before 1900, it was thought that calculus is quite difficult to teach. So calculus became beyond the reach of youngsters. But just in 1900, John Perry and others in England started propagating the view that essential ideas and methods of calculus were simple and could be taught even in schools. F.L. Griffin, pioneered the teaching of calculus to first year students. This was regarded as one of the most daring act in those days. 

Today not only the mathematics but many other subjects such as Physics, Chemistry, Economics and Biological Sciences are enjoying the fruits of calculus. 



<!-- Start of picture text -->
— —<br>v<br><!-- End of picture text -->

Reprint 2026-27 

